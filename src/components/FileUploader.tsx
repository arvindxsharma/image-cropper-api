
import { useState, useCallback, useRef } from 'react';
import { Upload, X, AlertCircle, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { ModuleConfig } from './InitialSetup';

interface FileUploaderProps {
  moduleConfig: ModuleConfig;
  onComplete: (files: { file: File, blackShadePercent: number, needsCropping: boolean }[]) => void;
  onBack: () => void;
}

interface FileWithPreview extends File {
  preview: string;
}

const FileUploader = ({ moduleConfig, onComplete, onBack }: FileUploaderProps) => {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [results, setResults] = useState<Array<{ file: File, blackShadePercent: number, needsCropping: boolean } | null>>(
    []
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    
    const selectedFiles = Array.from(e.target.files);
    const totalExpectedFiles = moduleConfig.rows * moduleConfig.columns;
    
    if (selectedFiles.length > totalExpectedFiles) {
      toast.error(`You can only upload ${totalExpectedFiles} files for this configuration`);
      return;
    }
    
    const newFiles = selectedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file)
    }));
    
    setFiles(prev => [...prev, ...newFiles]);
    
    // Reset input value to allow selecting the same files again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [moduleConfig]);

  const removeFile = (index: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].preview);
      newFiles.splice(index, 1);
      return newFiles;
    });
    setResults(prev => {
      const newResults = [...prev];
      newResults.splice(index, 1);
      return newResults;
    });
  };

  const simulateApiCall = async (file: File): Promise<{ blackShadePercent: number, needsCropping: boolean }> => {
    // This would be replaced with your actual Flask API call
    return new Promise(resolve => {
      // Simulate API processing time (between 500-2000ms)
      const delay = Math.random() * 1500 + 500;
      
      setTimeout(() => {
        // Simulate black shade detection (random value between 0-15%)
        const blackShadePercent = Math.random() * 15;
        // If black shade > 5%, it needs cropping
        const needsCropping = blackShadePercent > 5;
        
        resolve({
          blackShadePercent,
          needsCropping
        });
      }, delay);
    });
  };

  const uploadFiles = async () => {
    if (files.length === 0) {
      toast.error('Please select at least one file to upload');
      return;
    }
    
    setIsUploading(true);
    setResults(Array(files.length).fill(null));
    
    try {
      const newResults = [];
      
      for (let i = 0; i < files.length; i++) {
        setUploadProgress(Math.round((i / files.length) * 100));
        
        // Call API for each file
        const result = await simulateApiCall(files[i]);
        
        newResults.push({
          file: files[i],
          blackShadePercent: result.blackShadePercent,
          needsCropping: result.needsCropping
        });
        
        // Update results incrementally 
        setResults(prev => {
          const updated = [...prev];
          updated[i] = {
            file: files[i],
            blackShadePercent: result.blackShadePercent,
            needsCropping: result.needsCropping
          };
          return updated;
        });
      }
      
      setUploadProgress(100);
      
      // Add a slight delay before completing to show 100% progress
      setTimeout(() => {
        toast.success('All files analyzed successfully');
        onComplete(newResults);
      }, 500);
    } catch (error) {
      toast.error('Error processing files. Please try again.');
      console.error(error);
    } finally {
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 800);
    }
  };

  return (
    <Card className="animate-scale-in w-full max-w-5xl mx-auto">
      <div className="p-6">
        <div className="space-y-2 mb-6">
          <h3 className="text-lg font-medium text-center">Upload Images</h3>
          <p className="text-sm text-muted-foreground text-center">
            Upload {moduleConfig.rows * moduleConfig.columns} images for your {moduleConfig.type} module ({moduleConfig.rows} rows × {moduleConfig.columns} columns)
          </p>
        </div>
        
        <div 
          className="border-2 border-dashed border-muted rounded-xl p-8 text-center mb-6 transition-all
                     hover:border-primary/50 hover:bg-secondary/30"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <div className="flex flex-col items-center justify-center space-y-2">
            <Upload 
              className="h-10 w-10 text-muted-foreground mb-2 animate-pulse" 
              strokeWidth={1.25}
            />
            <h3 className="font-medium text-base">
              Drag and drop your images, or <span className="text-primary">browse</span>
            </h3>
            <p className="text-sm text-muted-foreground">
              JPG, PNG or WEBP up to 10MB each
            </p>
          </div>
        </div>
        
        {files.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium mb-3">
              {files.length} file{files.length > 1 ? 's' : ''} selected
            </h4>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {files.map((file, index) => (
                <div key={index} className="relative group">
                  <div className="relative rounded-lg overflow-hidden aspect-square">
                    <img 
                      src={file.preview} 
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                    
                    {results[index] && (
                      <div className={`absolute inset-0 flex items-center justify-center ${
                        results[index]?.needsCropping 
                          ? 'bg-destructive/10' 
                          : 'bg-primary/10'
                      }`}>
                        {results[index]?.needsCropping ? (
                          <div className="text-center bg-white/80 backdrop-blur-sm p-2 rounded-lg">
                            <AlertCircle className="w-5 h-5 text-destructive mx-auto mb-1" />
                            <span className="text-xs font-medium">
                              Needs Cropping
                            </span>
                          </div>
                        ) : (
                          <div className="text-center bg-white/80 backdrop-blur-sm p-2 rounded-lg">
                            <Check className="w-5 h-5 text-primary mx-auto mb-1" />
                            <span className="text-xs font-medium">
                              Image OK
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <button
                    type="button"
                    className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1
                               opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeFile(index)}
                  >
                    <X className="h-3 w-3" />
                  </button>
                  
                  <div className="mt-1 text-xs truncate text-muted-foreground">
                    {file.name.length > 20 ? file.name.substring(0, 17) + '...' : file.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {isUploading && (
          <div className="mb-6 space-y-2">
            <Progress value={uploadProgress} className="h-2" />
            <p className="text-xs text-center text-muted-foreground">
              Analyzing {uploadProgress}%
            </p>
          </div>
        )}
        
        <div className="flex justify-between space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isUploading}
            className="btn-ghost"
          >
            Back
          </Button>
          
          <Button
            type="button"
            onClick={uploadFiles}
            disabled={isUploading || files.length === 0}
            className="btn-primary ml-auto"
          >
            {isUploading ? (
              <>
                <div className="loading-dots">
                  <div></div>
                  <div></div>
                  <div></div>
                </div>
              </>
            ) : (
              'Upload & Analyze'
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default FileUploader;
