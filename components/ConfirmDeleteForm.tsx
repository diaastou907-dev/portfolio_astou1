'use client';

type ConfirmDeleteFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  label?: string;
  fields?: Record<string, string>;
};

export function ConfirmDeleteForm({ action, id, label = 'Supprimer', fields = {} }: ConfirmDeleteFormProps) {
  return (
    <form action={action} data-destructive-action>
      <input type="hidden" name="id" value={id} />
      {Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <button
        className="text-sm text-red-700 underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
        type="submit"
        aria-label={`${label} cet élément`}
      >
        {label}
      </button>
    </form>
  );
}
