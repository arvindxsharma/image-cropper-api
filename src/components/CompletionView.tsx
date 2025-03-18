
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface CompletionViewProps {
  onReset: () => void;
}

const CompletionView = ({ onReset }: CompletionViewProps) => {
  return (
    <Card className="animate-scale-in w-full max-w-md mx-auto text-center p-8">
      <div className="flex flex-col items-center">
        <div className="rounded-full bg-green-100 p-3 mb-4">
          <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        
        <h3 className="text-xl font-semibold mb-2">Process Complete</h3>
        
        <p className="text-muted-foreground mb-6">
          All images have been successfully processed and saved locally.
        </p>
        
        <Button onClick={onReset} className="btn-primary">
          Start New Batch
        </Button>
      </div>
    </Card>
  );
};

export default CompletionView;
