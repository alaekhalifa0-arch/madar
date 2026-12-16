import './globals.css'
import AmbientSound from '@/components/AmbientSound'
import ShootingCursor from '@/components/ShootingCursor'
export const metadata = { title: 'MADAR – Your Universe', description: 'Explore. Learn. Build. Connect. Grow.' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}<ShootingCursor /><AmbientSound /></body></html>
}