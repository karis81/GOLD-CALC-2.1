import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminDashboard from './AdminDashboard';

export default async function AdminPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  const customer = await prisma.customer.findUnique({
    where: { id: session.customerId },
    include: { settings: true },
  });

  if (!customer || !customer.settings) {
    redirect('/login');
  }

  return <AdminDashboard customer={customer} settings={customer.settings} />;
}
