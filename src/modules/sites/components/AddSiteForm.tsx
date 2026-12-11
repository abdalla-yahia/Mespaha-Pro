import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button, Dialog, Input } from '@/shared/ui';
import { siteFormSchema, type SiteFormOutput } from '../schemas/site.schema';
import type { SiteFormValues } from '../types/sites.types';

export type AddSiteFormProps = {
  open: boolean;
  onClose: () => void;
  /** Called with the validated, URL-normalized values on submit. */
  onAdded: (values: SiteFormOutput) => void;
  title: string;
  closeLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  urlLabel: string;
  urlPlaceholder: string;
  submitLabel: string;
  cancelLabel: string;
  /** Translates a schema error code (`required` / `invalidUrl` / `tooLong`). */
  errorMessage: (code: string) => string;
};

/**
 * Add-site form (rule 03 §5): React Hook Form + Zod, project `Input`
 * controls (errors next to the field with `aria-describedby` +
 * `role="alert"`), `noValidate` so all messages come from i18n, submit
 * disabled while in flight, values kept on error. The URL is normalized
 * (`https://` added when the scheme is missing) by the schema — the name
 * is never used as a class name.
 */
export function AddSiteForm({
  open,
  onClose,
  onAdded,
  title,
  closeLabel,
  nameLabel,
  namePlaceholder,
  urlLabel,
  urlPlaceholder,
  submitLabel,
  cancelLabel,
  errorMessage,
}: AddSiteFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SiteFormValues>({
    resolver: zodResolver(siteFormSchema),
    mode: 'onBlur',
    defaultValues: { name: '', url: '' },
  });

  const submit = (values: SiteFormOutput) => {
    onAdded(values);
    reset();
  };

  const nameError = errors.name?.message;
  const urlError = errors.url?.message;

  return (
    <Dialog open={open} title={title} closeLabel={closeLabel} onClose={onClose}>
      <form noValidate onSubmit={(event) => void handleSubmit(submit)(event)}>
        <div className="mb-4">
          <Input
            id="site-name"
            label={nameLabel}
            type="text"
            placeholder={namePlaceholder}
            {...(nameError ? { error: errorMessage(nameError) } : {})}
            {...register('name')}
          />
        </div>
        <div className="mb-4">
          <Input
            id="site-url"
            label={urlLabel}
            type="url"
            inputMode="url"
            placeholder={urlPlaceholder}
            {...(urlError ? { error: errorMessage(urlError) } : {})}
            {...register('url')}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" type="button" onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant="primary" type="submit" isLoading={isSubmitting}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
