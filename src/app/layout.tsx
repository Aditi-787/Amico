import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'Amico — Your AI Friends',
  description: 'Meet your AI friends — real personalities, real conversations.',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#ff2da3',
          colorBackground: '#13111f',
          colorInputBackground: '#1e1a2e',
          colorInputText: '#ffffff',
          colorText: '#ffffff',
          colorTextSecondary: 'rgba(255,255,255,0.5)',
          colorNeutral: '#ffffff',
          colorShimmer: 'rgba(255,255,255,0.05)',
          borderRadius: '12px',
          fontFamily: 'DM Sans, sans-serif',
        },
        elements: {
          card: {
            background: '#13111f',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 25px 80px rgba(0,0,0,0.6)',
          },
          headerTitle: { color: '#ffffff', fontWeight: '800' },
          headerSubtitle: { color: 'rgba(255,255,255,0.5)' },
          socialButtonsBlockButton: {
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#ffffff',
            '&:hover': { background: 'rgba(255,255,255,0.1)' },
          },
          socialButtonsBlockButtonText: { color: '#ffffff' },
          dividerLine: { background: 'rgba(255,255,255,0.08)' },
          dividerText: { color: 'rgba(255,255,255,0.3)' },
          formFieldLabel: { color: 'rgba(255,255,255,0.6)' },
          formFieldInput: {
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#ffffff',
            '&:focus': { border: '1px solid #ff2da3', boxShadow: '0 0 0 2px rgba(255,45,163,0.15)' },
          },
          formButtonPrimary: {
            background: 'linear-gradient(135deg, #ff2da3, #7b2ff7)',
            '&:hover': { opacity: 0.9 },
          },
          footerActionText: { color: 'rgba(255,255,255,0.4)' },
          footerActionLink: { color: '#ff2da3' },
          identityPreviewText: { color: '#ffffff' },
          identityPreviewEditButton: { color: '#ff2da3' },
          userButtonAvatarBox: { width: '32px', height: '32px' },
          userPreviewMainIdentifier: { color: '#ffffff' },
          userPreviewSecondaryIdentifier: { color: 'rgba(255,255,255,0.5)' },
          menuItem: {
            color: '#ffffff',
            '&:hover': { background: 'rgba(255,255,255,0.06)' },
          },
          menuList: {
            background: '#13111f',
            border: '1px solid rgba(255,255,255,0.08)',
          },
          navbarButton: { color: 'rgba(255,255,255,0.7)' },
          navbarButtonActive: { color: '#ffffff' },
          profileSectionPrimaryButton: {
            color: '#ff2da3',
            '&:hover': { background: 'rgba(255,45,163,0.08)' },
          },
          badge: { background: 'rgba(255,45,163,0.15)', color: '#ff2da3' },
          avatarBox: { borderRadius: '12px' },
          userButtonPopoverCard: {
            background: '#13111f',
            border: '1px solid rgba(255,255,255,0.08)',
          },
          userButtonPopoverActionButton: {
            color: '#ffffff',
            '&:hover': { background: 'rgba(255,255,255,0.06)' },
          },
          userButtonPopoverActionButtonText: { color: 'rgba(255,255,255,0.7)' },
          userButtonPopoverFooter: { display: 'none' },
          modalContent: { background: '#13111f' },
          modalCloseButton: { color: 'rgba(255,255,255,0.5)' },
          otpCodeFieldInput: {
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#ffffff',
          },
          alertText: { color: 'rgba(255,255,255,0.7)' },
          formResendCodeLink: { color: '#ff2da3' },
          selectButton: {
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#ffffff',
          },
          selectSearchInput: {
            background: 'rgba(255,255,255,0.05)',
            color: '#ffffff',
          },
          selectOption: {
            color: '#ffffff',
            '&:hover': { background: 'rgba(255,255,255,0.06)' },
          },
        },
      }}
    >
      <html lang="en" className="dark">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link
            href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="bg-[#0a0812] text-white antialiased">
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1e1a2e',
                color: '#fff',
                border: '1px solid rgba(255,45,163,0.2)',
                borderRadius: '12px',
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  )
}