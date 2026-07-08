'use client'

import { SignedOut, SignedIn, SignInButton, UserButton } from '@clerk/nextjs'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import { ChevronDown, FileText, GraduationCap, LayoutDashboard, PenBox, StarIcon, User, Settings } from 'lucide-react'
import { Button } from './button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu'
import { ThemeToggle } from './theme-toggle'

const Header = () => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Prevent hydration mismatch by not rendering until mounted
  if (!mounted) {
    return (
      <header className='fixed top-0 z-50 w-full border-b border-gray-200/80 bg-white/80 shadow-sm backdrop-blur-[20px] dark:border-white/[0.08] dark:bg-black/70'>
        <nav className='container mx-auto px-4 h-16 flex items-center justify-between'>
          <Link href='/'>
            <div className="flex h-12 items-center">
              <Image
                src='/logo-light.png'
                alt='SPIKE LOGO' 
                width={200} 
                height={60}
                className='h-10 w-auto object-contain dark:hidden'
                priority
              />
              <Image
                src='/logo.png'
                alt='SPIKE LOGO'
                width={200}
                height={60}
                className='hidden h-10 w-auto object-contain dark:block'
                priority
              />
            </div>
          </Link>
          <div className='flex items-center space-x-4'>
            <div className='w-10 h-10 bg-gray-200 animate-pulse rounded'></div>
            <div className='w-24 h-10 bg-gray-200 animate-pulse rounded'></div>
          </div>
        </nav>
      </header>
    )
  }

  return (
    <header className='fixed top-0 z-50 w-full border-b border-gray-200/80 bg-white/80 shadow-sm backdrop-blur-[20px] dark:border-white/[0.08] dark:bg-black/70'>
      <nav className='container mx-auto px-4 h-16 flex items-center justify-between'>
        <Link href='/'>
          <div className="flex h-12 items-center">
            <Image
              src='/logo-light.png'
              alt='SPIKE LOGO' 
              width={200} 
              height={60}
              className='h-10 w-auto object-contain dark:hidden'
              priority
            />
            <Image
              src='/logo.png'
              alt='SPIKE LOGO'
              width={200}
              height={60}
              className='hidden h-10 w-auto object-contain dark:block'
              priority
            />
          </div>
        </Link>

        <div className='flex items-center space-x-4'>
          {/* Theme Toggle - Always visible */}
          <ThemeToggle />
          
          <SignedIn>
            <Link href={'/dashboard'}>
              <Button variant="outline" className="gap-2">
                <LayoutDashboard className='h-4 w-4' /> 
                <span className='hidden md:block'>Industry Insights</span>
              </Button>
            </Link>

            <Link href={'/interview'}>
              <Button variant="outline" className="gap-2">
                <GraduationCap className='h-4 w-4' /> 
                <span className='hidden md:block'>Interview Prep</span>
              </Button>
            </Link>
         
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="gap-2">
                  <StarIcon className='h-4 w-4' /> 
                  <span className='hidden md:block'>Growth Tools</span>
                  <ChevronDown className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem asChild>
                  <Link href={'/resume'} className='flex items-center gap-2'>
                    <FileText className='h-4 w-4' /> 
                    <span>Build Resume</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href={'/ai-cover-letter'} className='flex items-center gap-2'>
                    <PenBox className='h-4 w-4' /> 
                    <span>Cover Letter</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SignedIn>

          <SignedOut>
            <SignInButton mode="modal" afterSignInUrl="/dashboard">
              <Button variant="outline">Sign In</Button>
            </SignInButton>
          </SignedOut>
          
          <SignedIn>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-10 h-10",
                  userButtonPopoverCard: "shadow-xl",
                  userPreviewMainIdentifier: "font-semibold",
                  userButtonPopoverActionButton__manageAccount: "hidden",
                },
              }}
              afterSignOutUrl='/'
            >
              <UserButton.MenuItems>
                <UserButton.Link
                  label="Career Profile"
                  href="/profile"
                  labelIcon={<User className="h-4 w-4 text-slate-500" />}
                />
                <UserButton.Action
                  label="Account Settings"
                  labelIcon={<Settings className="h-4 w-4 text-slate-500" />}
                  open="profile"
                />
              </UserButton.MenuItems>
            </UserButton>
          </SignedIn>
        </div>
      </nav>
    </header>
  )
}

export default Header
