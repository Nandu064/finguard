import { RegisterForm } from '@/components/auth/RegisterForm'

export const metadata = {
  title: 'Create Account',
  description: 'Create a free FinGuard account and start analyzing your stock portfolio risk in minutes.',
  robots: { index: true },
}

export default function RegisterPage() {
  return <RegisterForm />
}
