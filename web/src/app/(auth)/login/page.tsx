import { LoginForm } from '@/components/auth/LoginForm'

export const metadata = {
  title: 'Sign In',
  description: 'Sign in to FinGuard to access your portfolio risk dashboard.',
  robots: { index: false },
}

export default function LoginPage() {
  return <LoginForm />
}
