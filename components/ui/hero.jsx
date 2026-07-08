"use client";

import React, { useEffect, useRef } from 'react'
import { Button } from './button'
import Link from 'next/link'
import Image from 'next/image'

const HeroSec = () => {
    

    const imageRef = useRef(null);

    useEffect(() => {
        const imageElement = imageRef.current;

        const handleScroll = () => {
            const scrollPosition = window.scrollY;
            const scrollThreshold = 100; 

            if(scrollPosition > scrollThreshold ){
                imageElement.classList.add('scrolled');
            }
            else{
                imageElement.classList.remove('scrolled');
            }
        }
        window.addEventListener('scroll', handleScroll);

        return () => {
            window.removeEventListener('scroll', handleScroll);
        }
    },[]);

  return (
    <section className='w-full pt-36 md:pt-48 pb-10'>
        <div className='space-y-6 text-center'>
            <div className='space-y-6 mx-auto'>
                <h1 className='text-5xl font-bold md:text-6xl lg:text-7xl xl:text-8xl font-extrabold tracking-tighter text-foreground'>
                    Your AI Career Coach for
                    <br/>
                    <span className="gradient-title-alt">Professional Success</span>
                </h1>
                <p >
                    Advance Your Career With Persionlized Guidance, Interview Prep, &
                    AI-Powered Tools For Job Success.
                </p>
            </div>
            <div>
                <Link href='/dashboard'>
                <Button size="lg" className='px-8'>
                    Get Started
                </Button>
                </Link>
            </div>

            <div className='hero-image-wrapper mt-10 md:mt-0'>
                <div ref={imageRef} className='hero-image'> 
                    <Image
                    src={"/banner.png"}
                    width={1280}
                    height={720}
                    alt='Banner Preview'
                    className='rounded-lg shadow-2xl border mx-auto'
                    priority
                    />
                </div>
            </div>

        </div>
    </section>
  )
}

export default HeroSec