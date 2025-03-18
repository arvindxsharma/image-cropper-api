
import { useState } from 'react';
import { ArrowLeft, PlayCircle, FileCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ModuleConfig } from './InitialSetup';

interface ProcessImagesProps {
  images: Array<{ 
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean,
    croppedFile?: File
  }>;
  moduleConfig: ModuleConfig;
  onBack: () => void;
  onComplete: () => void;
}

const ProcessImages = ({ images, moduleConfig, onBack, onComplete }: ProcessImagesProps) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processedCount, setProcessedCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  
  // Format images data for display
  const finalImages = images.map(img => {
    const fileToUse = img.croppedFile || img.file;
    return {
      name: fileToUse.name,
      size: formatFileSize(fileToUse.size),
      blackShadePercent: img.blackShadePercent,
      needsCropping: img.needsCropping,
      wasCropped: !!img.croppedFile,
      file: fileToUse
    };
  });
  
  // Format file size
  function formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return bytes + ' B';
    } else if (bytes < 1024 * 1024) {
      return (bytes / 1024).toFixed(1) + ' KB';
    } else {
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    }
  }
  
  // Run the model on all images
  const runModel = async () => {
    setIsProcessing(true);
    setProgress(0);
    setProcessedCount(0);
    
    try {
      // Simulate model running
      for (let i = 0; i < finalImages.length; i++) {
        // Simulate API call delay (1-3 seconds per image)
        const delay = Math.random() * 2000 + 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
        
        setProcessedCount(i + 1);
        setProgress(Math.round(((i + 1) / finalImages.length) * 100));
      }
      
      // Simulate a short final processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setIsComplete(true);
      toast.success('All images processed successfully');
    } catch (error) {
      toast.error('Error processing images');
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };
  
  return (
    <Card className="animate-scale-in w-full max-w-5xl mx-auto">
      <div className="p-6">
        <div className="space-y-2 mb-6">
          <h3 className="text-lg font-medium text-center">Process Images</h3>
          <p className="text-sm text-muted-foreground text-center">
            {isComplete 
              ? 'All images have been processed successfully' 
              : `Run the model on ${finalImages.length} images for your ${moduleConfig.type} module`}
          </p>
        </div>
        
        <div className="overflow-hidden border rounded-lg mb-6">
          <div className="bg-secondary/50 px-4 py-3 flex justify-between">
            <span className="text-sm font-medium">Images ({finalImages.length})</span>
            <span className="text-sm text-muted-foreground">
              {processedCount} of {finalImages.length} processed
            </span>
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full">
              <thead className="bg-secondary/30 sticky top-0">
                <tr>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">#</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Image</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Size</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Black %</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {finalImages.map((image, index) => (
                  <tr 
                    key={index}
                    className={`border-t border-border ${
                      index < processedCount ? 'bg-green-50/50' : ''
                    }`}
                  >
                    <td className="p-3 text-sm">{index + 1}</td>
                    <td className="p-3 text-sm flex items-center">
                      <div className="w-8 h-8 rounded overflow-hidden mr-2 bg-secondary flex-shrink-0">
                        <img 
                          src={URL.createObjectURL(image.file)} 
                          alt={image.name}
                          className="w-full h-full object-cover"
                          onLoad={(e) => URL.revokeObjectURL((e.target as HTMLImageElement).src)}
                        />
                      </div>
                      <span className="truncate max-w-[200px]">{image.name}</span>
                    </td>
                    <td className="p-3 text-sm">{image.size}</td>
                    <td className="p-3 text-sm">{image.blackShadePercent.toFixed(2)}%</td>
                    <td className="p-3 text-sm">
                      {image.wasCropped ? (
                        <Badge variant="outline" className="badge-outline bg-blue-50 text-blue-600 border-blue-200">
                          Cropped
                        </Badge>
                      ) : image.needsCropping ? (
                        <Badge variant="outline" className="badge-outline bg-yellow-50 text-yellow-600 border-yellow-200">
                          Needs Crop (Skipped)
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="badge-outline bg-green-50 text-green-600 border-green-200">
                          OK
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {isProcessing && (
          <div className="space-y-2 mb-6">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Processing...</span>
              <span>{progress}%</span>
            </div>
          </div>
        )}
        
        {isComplete && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <FileCheck className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-green-800">Processing Complete</h4>
                <p className="text-xs text-green-600 mt-1">
                  All images have been successfully processed and saved locally.
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={onBack}
            disabled={isProcessing}
            className="btn-ghost"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          
          {!isComplete ? (
            <Button
              onClick={runModel}
              disabled={isProcessing || finalImages.length === 0}
              className="btn-primary"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Run Model
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={onComplete}
              className="btn-primary"
            >
              Done
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ProcessImages;
