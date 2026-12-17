import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useT } from '@/context/LanguageContext';
import { Button, Card, FieldError, Input, Label, Textarea } from '@/components/common';
import { toast } from 'sonner';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(3),
  message: z.string().min(10),
});

type Values = z.infer<typeof schema>;

export function ContactPage() {
  const { t } = useT();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async () => {
    await new Promise((r) => setTimeout(r, 300));
    toast.success(t('pages.contact.sentSuccess'));
    reset();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-5xl font-black text-white">{t('pages.contact.title')}</h1>
        <p className="text-base text-muted mt-3">{t('pages.contact.subtitle')}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <Card className="p-5 flex items-start gap-3">
            <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white text-sm">{t('pages.contact.office')}</p>
              <p className="text-xs text-muted mt-1">Les Berges du Lac 2, 1053 Tunis, Tunisie</p>
            </div>
          </Card>
          <Card className="p-5 flex items-start gap-3">
            <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white text-sm">{t('common.labels.email')}</p>
              <p className="text-xs text-muted mt-1">support@playmatch.tn</p>
            </div>
          </Card>
          <Card className="p-5 flex items-start gap-3">
            <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white text-sm">{t('common.labels.phone')}</p>
              <p className="text-xs text-muted mt-1">+216 71 000 123</p>
            </div>
          </Card>
          <Card className="p-5 flex items-start gap-3">
            <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-white text-sm">{t('pages.stadiums.openingHours')}</p>
              <p className="text-xs text-muted mt-1">{t('pages.contact.hours')}</p>
            </div>
          </Card>
        </div>

        <Card className="p-6 sm:p-8 lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <Label>{t('common.labels.name')}</Label>
                <Input {...register('name')} placeholder="Bilel Magherby" />
                <FieldError message={errors.name?.message} />
              </div>
              <div>
                <Label>{t('common.labels.email')}</Label>
                <Input type="email" {...register('email')} placeholder="vous@mail.tn" />
                <FieldError message={errors.email?.message} />
              </div>
            </div>
            <div>
              <Label>{t('pages.contact.subject')}</Label>
              <Input {...register('subject')} />
              <FieldError message={errors.subject?.message} />
            </div>
            <div>
              <Label>{t('pages.contact.message')}</Label>
              <Textarea {...register('message')} rows={5} />
              <FieldError message={errors.message?.message} />
            </div>
            <Button type="submit" size="lg" loading={isSubmitting}>
              <Send className="h-4 w-4" />
              {t('common.actions.send')}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
