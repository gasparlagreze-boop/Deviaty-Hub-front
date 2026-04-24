import { redirect } from 'next/navigation';

export default function RootPage() {
  // Redirigir automáticamente a login como punto de entrada
  redirect('/login');
}
