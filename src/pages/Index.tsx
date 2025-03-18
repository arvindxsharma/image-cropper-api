
import { useState } from 'react';
import InitialSetup, { ModuleConfig } from '@/components/InitialSetup';
import FileUploader from '@/components/FileUploader';
import ImageCropper from '@/components/ImageCropper';
import ProcessImages from '@/components/ProcessImages';
import CompletionView from '@/components/CompletionView';

type AppStage = 'setup' | 'upload' | 'crop' | 'process' | 'complete';

const Index = () => {
  const [stage, setStage] = useState<AppStage>('setup');
  const [moduleConfig, setModuleConfig] = useState<ModuleConfig | null>(null);
  const [processedImages, setProcessedImages] = useState<Array<{ 
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean,
    croppedFile?: File
  }>>([]);
  
  // Handle initial setup completion
  const handleSetupComplete = (config: ModuleConfig) => {
    setModuleConfig(config);
    setStage('upload');
  };
  
  // Handle file upload completion
  const handleUploadComplete = (files: Array<{ 
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean 
  }>) => {
    setProcessedImages(files);
    
    // If any images need cropping, go to crop stage, otherwise skip to process
    const needsCropping = files.some(file => file.needsCropping);
    setStage(needsCropping ? 'crop' : 'process');
  };
  
  // Handle crop completion
  const handleCropComplete = (croppedImages: Array<{ 
    file: File, 
    blackShadePercent: number, 
    needsCropping: boolean,
    croppedFile?: File
  }>) => {
    setProcessedImages(croppedImages);
    setStage('process');
  };
  
  // Handle processing completion
  const handleProcessComplete = () => {
    setStage('complete');
  };
  
  // Reset the app to start again
  const handleReset = () => {
    setStage('setup');
    setModuleConfig(null);
    setProcessedImages([]);
  };
  
  // Render the current stage
  const renderStage = () => {
    switch (stage) {
      case 'setup':
        return <InitialSetup onComplete={handleSetupComplete} />;
      case 'upload':
        return moduleConfig && (
          <FileUploader 
            moduleConfig={moduleConfig} 
            onComplete={handleUploadComplete}
            onBack={() => setStage('setup')}
          />
        );
      case 'crop':
        return (
          <ImageCropper 
            images={processedImages}
            onComplete={handleCropComplete}
            onBack={() => setStage('upload')}
          />
        );
      case 'process':
        return moduleConfig && (
          <ProcessImages 
            images={processedImages}
            moduleConfig={moduleConfig}
            onComplete={handleProcessComplete}
            onBack={() => setStage('crop')}
          />
        );
      case 'complete':
        return <CompletionView onReset={handleReset} />;
      default:
        return <InitialSetup onComplete={handleSetupComplete} />;
    }
  };
  
  // Determine progress percentage for animation
  const getProgressPercentage = () => {
    const stages: AppStage[] = ['setup', 'upload', 'crop', 'process', 'complete'];
    const currentIndex = stages.indexOf(stage);
    return (currentIndex / (stages.length - 1)) * 100;
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b py-4 px-6 bg-white">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold">Image Processing Tool</h1>
            <p className="text-sm text-muted-foreground">
              Upload, analyze, and process images efficiently
            </p>
          </div>
          
          {/* Progress indicator */}
          <div className="hidden sm:block w-64">
            <div className="h-1 bg-secondary rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500 ease-in-out"
                style={{ width: `${getProgressPercentage()}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-1 text-xs text-muted-foreground">
              <span>Setup</span>
              <span>Upload</span>
              <span>Crop</span>
              <span>Process</span>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main content */}
      <main className="flex-grow py-8 px-6 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto">
          {renderStage()}
        </div>
      </main>
      
      {/* Footer */}
      <footer className="py-6 px-6 border-t bg-white">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>Image Processing Tool — Built with precision and elegance</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
