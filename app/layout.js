import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'
import DashboardShell from './components/DashboardShell'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Hotel Madiina - Admin Dashboard',
  description: 'Admin dashboard for Hotel Madiina order management',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50 dark:bg-[#0b0f19] text-gray-900 dark:text-gray-100`}>
        <DashboardShell>
          {children}
        </DashboardShell>
        <Toaster position="top-right" />
      </body>
    </html>
  )
}
