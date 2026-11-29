import { ApiError, apiRequest } from './api.client';
import { appendLocalFileField } from './form-image';
import type { SupportRequestType } from '../data/support';

export type SupportAttachment = {
  uri: string;
  name: string;
  mimeType?: string;
  size?: number;
};

export type CreateSupportRequestInput = {
  email: string;
  fullName: string;
  subject: string;
  type: SupportRequestType;
  message: string;
  attachment?: SupportAttachment | null;
};

export const supportService = {
  /** `POST /support/requests` (multipart por el adjunto opcional). */
  async sendRequest(input: CreateSupportRequestInput): Promise<{ ok: true }> {
    const form = new FormData();
    form.append('email', input.email.trim());
    form.append('fullName', input.fullName.trim());
    form.append('subject', input.subject.trim());
    form.append('type', input.type);
    form.append('message', input.message.trim());
    if (input.attachment) {
      await appendLocalFileField(form, 'attachment', input.attachment);
    }
    return apiRequest<{ ok: true }>('/support/requests', {
      method: 'POST',
      auth: true,
      body: form,
      formData: true,
    });
  },
};

export function supportErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return 'No pudimos enviar tu solicitud. Inténtalo de nuevo.';
}
