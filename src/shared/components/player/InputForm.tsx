import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/shared/components/ui/button';
import { useAlgorithm, usePlayback } from '@/shared/stores';

function SimpleInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs text-muted-foreground">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      />
    </div>
  );
}

interface InputFormProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  algorithm: any;
}

export function InputForm({ algorithm }: InputFormProps) {
  const setActiveAlgorithm = useAlgorithm((s) => s.setActiveAlgorithm);
  const setGenerator = usePlayback((s) => s.setGenerator);
  const reset = usePlayback((s) => s.reset);

  const buildDefaults = useCallback(() => {
    const defaults: Record<string, string> = {};
    const input = algorithm.generateInput() as Record<string, unknown>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    algorithm.inputSchema.fields.forEach((field: any) => {
      const val = input[field.key];
      if (Array.isArray(val)) {
        defaults[field.key] = typeof val[0] === 'object' && val[0] !== null
          ? JSON.stringify(val)
          : val.join(', ');
      } else {
        defaults[field.key] = String(val ?? '');
      }
    });
    return defaults;
  }, [algorithm]);

  const [formValues, setFormValues] = useState<Record<string, string>>(() => buildDefaults());

  useEffect(() => {
    setFormValues(buildDefaults());
  }, [buildDefaults]);

  const handleRun = () => {
    reset();
    const input: Record<string, unknown> = {};
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    algorithm.inputSchema.fields.forEach((field: any) => {
      const raw = formValues[field.key] ?? '';
      switch (field.type) {
        case 'array': {
          const trimmed = raw.trim();
          if (trimmed.startsWith('[')) {
            try {
              input[field.key] = JSON.parse(trimmed);
            } catch {
              input[field.key] = [];
            }
          } else {
            input[field.key] = raw.split(',').map((s: string) => parseFloat(s.trim())).filter((n: number) => !isNaN(n));
          }
          break;
        }
        case 'number':
          input[field.key] = parseFloat(raw);
          break;
        default:
          input[field.key] = raw;
      }
    });

    const fields = algorithm.inputSchema.fields;
    // Unwrap: if single field, pass value directly (matches generateInput shape)
    const algoInput = fields.length === 1 ? input[fields[0].key] : input;

    const gen = algorithm.execute(algoInput);
    let count = 0;
    for (const _step of gen) {
      count++;
    }
    setActiveAlgorithm(algorithm, algoInput);
    const finalGen = algorithm.execute(algoInput);
    setGenerator(finalGen, count);
  };

  const handleSetDefault = () => {
    setFormValues(buildDefaults());
  };

  return (
    <div className="space-y-4">
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      {algorithm.inputSchema.fields.map((field: any) => (
        <SimpleInput
          key={field.key}
          label={field.label}
          value={formValues[field.key] ?? ''}
          onChange={(v) => setFormValues((prev) => ({ ...prev, [field.key]: v }))}
          placeholder={field.type === 'array' ? 'e.g. 5, 3, 8, 1, 9, 2' : undefined}
        />
      ))}

      <div className="flex gap-2">
        <Button onClick={handleRun} className="flex-1">
          Run
        </Button>
        <Button variant="outline" onClick={handleSetDefault}>
          Default
        </Button>
      </div>
    </div>
  );
}
