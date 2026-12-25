import { Contact, FileText, Link2, Mail, MessageSquare, Phone, Wifi } from 'lucide-react';
import type { QrContentType } from '../types';

interface TypeIconProps {
  type: QrContentType;
  className?: string;
}

export function TypeIcon({ type, className = 'w-4 h-4' }: TypeIconProps) {
  switch (type) {
    case 'url':
      return <Link2 className={className} aria-hidden="true" />;
    case 'wifi':
      return <Wifi className={className} aria-hidden="true" />;
    case 'email':
      return <Mail className={className} aria-hidden="true" />;
    case 'phone':
      return <Phone className={className} aria-hidden="true" />;
    case 'sms':
      return <MessageSquare className={className} aria-hidden="true" />;
    case 'vcard':
      return <Contact className={className} aria-hidden="true" />;
    default:
      return <FileText className={className} aria-hidden="true" />;
  }
}
