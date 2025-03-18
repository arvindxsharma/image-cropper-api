
import { useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';

export type ModuleConfig = {
  type: 'mono' | 'poly' | 'thin';
  rows: number;
  columns: number;
};

interface InitialSetupProps {
  onComplete: (config: ModuleConfig) => void;
}

const InitialSetup = ({ onComplete }: InitialSetupProps) => {
  const [moduleType, setModuleType] = useState<'mono' | 'poly' | 'thin'>('mono');
  const [rows, setRows] = useState<string>('');
  const [columns, setColumns] = useState<string>('');
  const [isHovering, setIsHovering] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const rowsNum = parseInt(rows, 10);
    const columnsNum = parseInt(columns, 10);
    
    if (isNaN(rowsNum) || isNaN(columnsNum) || rowsNum <= 0 || columnsNum <= 0) {
      toast.error('Please enter valid positive numbers for rows and columns');
      return;
    }
    
    if (rowsNum > 20 || columnsNum > 20) {
      toast.error('Maximum value for rows and columns is 20');
      return;
    }
    
    onComplete({
      type: moduleType,
      rows: rowsNum,
      columns: columnsNum
    });
    
    toast.success('Configuration saved');
  };

  return (
    <Card className="animate-scale-in w-full max-w-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <h3 className="text-lg font-medium text-center">Module Configuration</h3>
          <p className="text-sm text-muted-foreground text-center">
            Set up your module type and dimensions
          </p>
        </div>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="module-type" className="text-sm font-medium">
              Module Type
            </Label>
            <RadioGroup
              value={moduleType}
              onValueChange={(value) => setModuleType(value as 'mono' | 'poly' | 'thin')}
              className="flex flex-col space-y-1"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="mono" id="mono" />
                <Label htmlFor="mono" className="cursor-pointer">Monocrystalline</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="poly" id="poly" />
                <Label htmlFor="poly" className="cursor-pointer">Polycrystalline</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="thin" id="thin" />
                <Label htmlFor="thin" className="cursor-pointer">Thin Film</Label>
              </div>
            </RadioGroup>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rows" className="text-sm font-medium">
                Number of Rows
              </Label>
              <Input
                id="rows"
                type="number"
                min="1"
                max="20"
                placeholder="e.g. 6"
                value={rows}
                onChange={(e) => setRows(e.target.value)}
                className="input-field"
                required
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="columns" className="text-sm font-medium">
                Number of Columns
              </Label>
              <Input
                id="columns"
                type="number"
                min="1"
                max="20"
                placeholder="e.g. 8"
                value={columns}
                onChange={(e) => setColumns(e.target.value)}
                className="input-field"
                required
              />
            </div>
          </div>
        </div>
        
        <Button
          type="submit"
          className="w-full btn-primary group"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <span className="mr-2">Continue</span>
          {isHovering ? (
            <ArrowRight size={16} className="animate-slide-up inline" />
          ) : (
            <Check size={16} className="inline" />
          )}
        </Button>
      </form>
    </Card>
  );
};

export default InitialSetup;
