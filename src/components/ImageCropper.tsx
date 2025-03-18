
import { useState, useRef, useEffect } from 'react';
import { ArrowLeft, ArrowRight, Save, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';

interface ImageCropperProps {
  images: Array<{ 
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean,
    croppedFile?: File
  }>;
  onComplete: (croppedImages: Array<{ 
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean,
    croppedFile?: File
  }>) => void;
  onBack: () => void;
}

const ImageCropper = ({ images, onComplete, onBack }: ImageCropperProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [cropBox, setCropBox] = useState({ x: 0, y: 0, width: 100, height: 100 });
  const [zoomLevel, setZoomLevel] = useState(1);
  const [processedImages, setProcessedImages] = useState<Array<{
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean,
    croppedFile?: File
  }>>(images);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const imagesToCrop = images.filter(img => img.needsCropping);
  const currentImage = imagesToCrop[currentImageIndex];
  
  // Initialize the canvas when the current image changes
  useEffect(() => {
    if (!currentImage || !canvasRef.current || !imageRef.current) return;
    
    const image = imageRef.current;
    
    image.onload = () => {
      // Reset zoom level for each new image
      setZoomLevel(1);
      
      if (image.width && image.height && containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const containerHeight = containerRef.current.clientHeight;
        
        // Calculate the scale to fit the image entirely within the container
        const scaleX = containerWidth / image.width;
        const scaleY = containerHeight / image.height;
        const scale = Math.min(scaleX, scaleY) * 0.9; // 90% of the container size
        
        // Calculate dimensions for the crop box (80% of the scaled image)
        const newWidth = image.width * scale * 0.8;
        const newHeight = image.height * scale * 0.8;
        
        // Center the crop box
        setCropBox({
          x: (containerWidth - newWidth) / 2,
          y: (containerHeight - newHeight) / 2,
          width: newWidth,
          height: newHeight
        });
      }
      
      drawCanvas();
    };
    
    // Set the image source
    image.src = URL.createObjectURL(currentImage.file);
    
    return () => {
      URL.revokeObjectURL(image.src);
    };
  }, [currentImageIndex, currentImage]);
  
  // Redraw canvas when crop box or zoom changes
  useEffect(() => {
    drawCanvas();
  }, [cropBox, zoomLevel]);
  
  const drawCanvas = () => {
    if (!canvasRef.current || !imageRef.current || !containerRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const image = imageRef.current;
    const container = containerRef.current;
    
    if (!ctx) return;
    
    // Set canvas size to match container
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Calculate the scale to fit the image entirely within the container
    const scaleX = canvas.width / image.width;
    const scaleY = canvas.height / image.height;
    const scale = Math.min(scaleX, scaleY) * 0.9; // 90% of container size
    
    // Apply zoom to the scale
    const finalScale = scale * zoomLevel;
    
    // Calculate the dimensions of the image after scaling
    const scaledWidth = image.width * finalScale;
    const scaledHeight = image.height * finalScale;
    
    // Center the image
    const offsetX = (canvas.width - scaledWidth) / 2;
    const offsetY = (canvas.height - scaledHeight) / 2;
    
    ctx.save();
    
    // Draw the image
    ctx.drawImage(image, offsetX, offsetY, scaledWidth, scaledHeight);
    
    // Draw semi-transparent overlay for the area outside the crop box
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Clear the crop box area
    ctx.clearRect(cropBox.x, cropBox.y, cropBox.width, cropBox.height);
    
    // Draw crop box border
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.strokeRect(cropBox.x, cropBox.y, cropBox.width, cropBox.height);
    
    // Draw resize handles
    const handleSize = 8;
    const handlePositions = [
      { x: cropBox.x - handleSize / 2, y: cropBox.y - handleSize / 2 }, // Top-left
      { x: cropBox.x + cropBox.width - handleSize / 2, y: cropBox.y - handleSize / 2 }, // Top-right
      { x: cropBox.x - handleSize / 2, y: cropBox.y + cropBox.height - handleSize / 2 }, // Bottom-left
      { x: cropBox.x + cropBox.width - handleSize / 2, y: cropBox.y + cropBox.height - handleSize / 2 }, // Bottom-right
      { x: cropBox.x + cropBox.width / 2 - handleSize / 2, y: cropBox.y - handleSize / 2 }, // Top-center
      { x: cropBox.x + cropBox.width / 2 - handleSize / 2, y: cropBox.y + cropBox.height - handleSize / 2 }, // Bottom-center
      { x: cropBox.x - handleSize / 2, y: cropBox.y + cropBox.height / 2 - handleSize / 2 }, // Left-center
      { x: cropBox.x + cropBox.width - handleSize / 2, y: cropBox.y + cropBox.height / 2 - handleSize / 2 }, // Right-center
    ];
    
    ctx.fillStyle = 'white';
    handlePositions.forEach(pos => {
      ctx.fillRect(pos.x, pos.y, handleSize, handleSize);
    });
    
    // Draw grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    
    // Vertical lines (dividing into thirds)
    for (let i = 1; i < 3; i++) {
      const x = cropBox.x + (cropBox.width * i) / 3;
      ctx.beginPath();
      ctx.moveTo(x, cropBox.y);
      ctx.lineTo(x, cropBox.y + cropBox.height);
      ctx.stroke();
    }
    
    // Horizontal lines (dividing into thirds)
    for (let i = 1; i < 3; i++) {
      const y = cropBox.y + (cropBox.height * i) / 3;
      ctx.beginPath();
      ctx.moveTo(cropBox.x, y);
      ctx.lineTo(cropBox.x + cropBox.width, y);
      ctx.stroke();
    }
    
    ctx.restore();
  };
  
  // Mouse interaction variables
  const [dragging, setDragging] = useState(false);
  const [resizing, setResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<number | null>(null);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [startCropBox, setStartCropBox] = useState({ ...cropBox });
  
  // Mouse down handler
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if click is inside the crop box but not on a handle
    const insideCropBox = 
      x >= cropBox.x && 
      x <= cropBox.x + cropBox.width && 
      y >= cropBox.y && 
      y <= cropBox.y + cropBox.height;
    
    // Check if click is on a resize handle
    const handleSize = 8;
    const handlePositions = [
      { x: cropBox.x - handleSize / 2, y: cropBox.y - handleSize / 2 }, // Top-left
      { x: cropBox.x + cropBox.width - handleSize / 2, y: cropBox.y - handleSize / 2 }, // Top-right
      { x: cropBox.x - handleSize / 2, y: cropBox.y + cropBox.height - handleSize / 2 }, // Bottom-left
      { x: cropBox.x + cropBox.width - handleSize / 2, y: cropBox.y + cropBox.height - handleSize / 2 }, // Bottom-right
      { x: cropBox.x + cropBox.width / 2 - handleSize / 2, y: cropBox.y - handleSize / 2 }, // Top-center
      { x: cropBox.x + cropBox.width / 2 - handleSize / 2, y: cropBox.y + cropBox.height - handleSize / 2 }, // Bottom-center
      { x: cropBox.x - handleSize / 2, y: cropBox.y + cropBox.height / 2 - handleSize / 2 }, // Left-center
      { x: cropBox.x + cropBox.width - handleSize / 2, y: cropBox.y + cropBox.height / 2 - handleSize / 2 }, // Right-center
    ];
    
    let onHandle = false;
    handlePositions.forEach((pos, index) => {
      if (
        x >= pos.x && 
        x <= pos.x + handleSize && 
        y >= pos.y && 
        y <= pos.y + handleSize
      ) {
        setResizing(true);
        setResizeHandle(index);
        onHandle = true;
      }
    });
    
    if (!onHandle && insideCropBox) {
      setDragging(true);
    } else if (!onHandle) {
      // If clicked outside and not on a handle, don't do anything
      return;
    }
    
    setStartPoint({ x, y });
    setStartCropBox({ ...cropBox });
  };
  
  // Mouse move handler
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if ((!dragging && !resizing) || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate movement
    const dx = x - startPoint.x;
    const dy = y - startPoint.y;
    
    if (dragging) {
      // Move the crop box
      setCropBox({
        ...cropBox,
        x: Math.max(0, Math.min(canvas.width - cropBox.width, startCropBox.x + dx)),
        y: Math.max(0, Math.min(canvas.height - cropBox.height, startCropBox.y + dy))
      });
    } else if (resizing && resizeHandle !== null) {
      let newCropBox = { ...cropBox };
      
      // Minimum size
      const minSize = 50;
      
      switch (resizeHandle) {
        case 0: // Top-left
          newCropBox = {
            x: Math.min(startCropBox.x + dx, startCropBox.x + startCropBox.width - minSize),
            y: Math.min(startCropBox.y + dy, startCropBox.y + startCropBox.height - minSize),
            width: Math.max(minSize, startCropBox.width - dx),
            height: Math.max(minSize, startCropBox.height - dy)
          };
          break;
        case 1: // Top-right
          newCropBox = {
            x: startCropBox.x,
            y: Math.min(startCropBox.y + dy, startCropBox.y + startCropBox.height - minSize),
            width: Math.max(minSize, startCropBox.width + dx),
            height: Math.max(minSize, startCropBox.height - dy)
          };
          break;
        case 2: // Bottom-left
          newCropBox = {
            x: Math.min(startCropBox.x + dx, startCropBox.x + startCropBox.width - minSize),
            y: startCropBox.y,
            width: Math.max(minSize, startCropBox.width - dx),
            height: Math.max(minSize, startCropBox.height + dy)
          };
          break;
        case 3: // Bottom-right
          newCropBox = {
            x: startCropBox.x,
            y: startCropBox.y,
            width: Math.max(minSize, startCropBox.width + dx),
            height: Math.max(minSize, startCropBox.height + dy)
          };
          break;
        case 4: // Top-center
          newCropBox = {
            x: startCropBox.x,
            y: Math.min(startCropBox.y + dy, startCropBox.y + startCropBox.height - minSize),
            width: startCropBox.width,
            height: Math.max(minSize, startCropBox.height - dy)
          };
          break;
        case 5: // Bottom-center
          newCropBox = {
            x: startCropBox.x,
            y: startCropBox.y,
            width: startCropBox.width,
            height: Math.max(minSize, startCropBox.height + dy)
          };
          break;
        case 6: // Left-center
          newCropBox = {
            x: Math.min(startCropBox.x + dx, startCropBox.x + startCropBox.width - minSize),
            y: startCropBox.y,
            width: Math.max(minSize, startCropBox.width - dx),
            height: startCropBox.height
          };
          break;
        case 7: // Right-center
          newCropBox = {
            x: startCropBox.x,
            y: startCropBox.y,
            width: Math.max(minSize, startCropBox.width + dx),
            height: startCropBox.height
          };
          break;
      }
      
      // Ensure crop box stays within canvas
      newCropBox.x = Math.max(0, Math.min(canvas.width - newCropBox.width, newCropBox.x));
      newCropBox.y = Math.max(0, Math.min(canvas.height - newCropBox.height, newCropBox.y));
      
      setCropBox(newCropBox);
    }
  };
  
  // Mouse up handler
  const handleMouseUp = () => {
    setDragging(false);
    setResizing(false);
  };
  
  // Apply crop to the current image
  const applyCrop = () => {
    if (!imageRef.current || !canvasRef.current) return;
    
    const image = imageRef.current;
    const canvas = canvasRef.current;
    
    // Create a new canvas to draw the cropped image
    const cropCanvas = document.createElement('canvas');
    const ctx = cropCanvas.getContext('2d');
    
    if (!ctx) return;
    
    // Calculate the scale to fit the image entirely within the container
    const scaleX = canvas.width / image.width;
    const scaleY = canvas.height / image.height;
    const scale = Math.min(scaleX, scaleY) * 0.9; // 90% of container size
    
    // Apply zoom to the scale
    const finalScale = scale * zoomLevel;
    
    // Calculate the dimensions of the image after scaling
    const scaledWidth = image.width * finalScale;
    const scaledHeight = image.height * finalScale;
    
    // Center the image
    const offsetX = (canvas.width - scaledWidth) / 2;
    const offsetY = (canvas.height - scaledHeight) / 2;
    
    // Calculate source coordinates (in the original image)
    const sourceX = (cropBox.x - offsetX) / finalScale;
    const sourceY = (cropBox.y - offsetY) / finalScale;
    const sourceWidth = cropBox.width / finalScale;
    const sourceHeight = cropBox.height / finalScale;
    
    // Set the cropped canvas size
    cropCanvas.width = sourceWidth;
    cropCanvas.height = sourceHeight;
    
    // Draw the cropped image
    ctx.drawImage(
      image,
      sourceX, sourceY, sourceWidth, sourceHeight,
      0, 0, cropCanvas.width, cropCanvas.height
    );
    
    // Convert canvas to blob
    cropCanvas.toBlob((blob) => {
      if (!blob) return;
      
      // Create a new file from the blob
      const croppedFile = new File([blob], `cropped_${currentImage.file.name}`, {
        type: currentImage.file.type,
        lastModified: new Date().getTime()
      });
      
      // Update the processed images array
      setProcessedImages(prev => {
        const updated = [...prev];
        const imageIndex = updated.findIndex(img => 
          img.file.name === currentImage.file.name && 
          img.blackShadePercent === currentImage.blackShadePercent
        );
        
        if (imageIndex !== -1) {
          updated[imageIndex] = {
            ...updated[imageIndex],
            croppedFile
          };
        }
        
        return updated;
      });
      
      toast.success('Image cropped successfully');
      
      // Move to the next image if available
      if (currentImageIndex < imagesToCrop.length - 1) {
        setCurrentImageIndex(currentImageIndex + 1);
      }
    }, currentImage.file.type);
  };
  
  // Skip cropping for the current image
  const skipCrop = () => {
    toast('Skipped cropping for this image');
    
    // Move to the next image if available
    if (currentImageIndex < imagesToCrop.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    }
  };
  
  // Reset zoom level
  const resetZoom = () => {
    setZoomLevel(1);
    toast('Zoom reset');
  };
  
  // Complete the cropping process
  const finishCropping = () => {
    // Check if all images that need cropping have been processed
    const unprocessedImages = processedImages.filter(
      img => img.needsCropping && !img.croppedFile
    );
    
    if (unprocessedImages.length > 0) {
      toast.warning(`${unprocessedImages.length} image(s) still need cropping`);
      return;
    }
    
    onComplete(processedImages);
  };
  
  // If there are no images that need cropping, skip this step
  if (imagesToCrop.length === 0) {
    useEffect(() => {
      toast.success('No images need cropping');
      onComplete(images);
    }, []);
    
    return (
      <Card className="animate-scale-in w-full max-w-5xl mx-auto p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium mb-2">No Images Need Cropping</h3>
          <p className="text-sm text-muted-foreground">
            All images passed the black shade check.
          </p>
          <div className="flex justify-center mt-6">
            <Button onClick={() => onComplete(images)} className="btn-primary">
              Continue
            </Button>
          </div>
        </div>
      </Card>
    );
  }
  
  return (
    <Card className="animate-scale-in w-full max-w-5xl mx-auto">
      <div className="p-6">
        <div className="space-y-2 mb-6">
          <h3 className="text-lg font-medium text-center">Crop Images</h3>
          <p className="text-sm text-muted-foreground text-center">
            {`Image ${currentImageIndex + 1} of ${imagesToCrop.length} needs cropping`}
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row gap-6">
          <div 
            ref={containerRef}
            className="relative flex-grow bg-black rounded-lg overflow-hidden"
            style={{ height: '400px' }}
          >
            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            />
            <img 
              ref={imageRef}
              src=""
              alt="crop preview"
              className="hidden"
            />
          </div>
          
          <div className="w-full md:w-64 space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Zoom</span>
                <span className="text-sm text-muted-foreground">{Math.round(zoomLevel * 100)}%</span>
              </div>
              <Slider
                value={[zoomLevel * 100]}
                min={50}
                max={200}
                step={1}
                onValueChange={(value) => setZoomLevel(value[0] / 100)}
              />
              <Button 
                onClick={resetZoom}
                variant="outline" 
                size="sm"
                className="w-full text-xs mt-1"
              >
                Reset Zoom
              </Button>
            </div>
            
            <div className="space-y-4">
              <Button 
                onClick={applyCrop}
                className="w-full btn-primary"
              >
                <Save className="w-4 h-4 mr-2" />
                Apply Crop
              </Button>
              
              <Button 
                onClick={skipCrop}
                variant="outline"
                className="w-full btn-ghost"
              >
                <X className="w-4 h-4 mr-2" />
                Skip Cropping
              </Button>
            </div>
            
            <div className="text-sm text-muted-foreground">
              <p className="mb-2">Image Details:</p>
              <p>• {currentImage?.file.name.slice(0, 20)}...</p>
              <p>• Black shade: {currentImage?.blackShadePercent.toFixed(2)}%</p>
              <p>• Status: Needs cropping</p>
            </div>
          </div>
        </div>
        
        <div className="flex justify-between mt-6">
          <Button
            variant="outline"
            onClick={onBack}
            className="btn-ghost"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => setCurrentImageIndex(Math.max(0, currentImageIndex - 1))}
              disabled={currentImageIndex === 0}
              className="btn-ghost"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            
            <div className="bg-secondary rounded-full px-3 py-2 text-sm flex items-center">
              {currentImageIndex + 1} / {imagesToCrop.length}
            </div>
            
            <Button
              variant="outline"
              onClick={() => setCurrentImageIndex(Math.min(imagesToCrop.length - 1, currentImageIndex + 1))}
              disabled={currentImageIndex === imagesToCrop.length - 1}
              className="btn-ghost"
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
          
          <Button
            onClick={finishCropping}
            className="btn-primary"
          >
            <Check className="w-4 h-4 mr-2" />
            Finish
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ImageCropper;
