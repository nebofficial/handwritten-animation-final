"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { motion, useAnimation } from "framer-motion"
import { Pen, Pencil, Download, Video, StopCircle, AlignLeft, AlignCenter, AlignRight, AlignJustify } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import Image from "next/image"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select"
import { ChromePicker } from 'react-color'
import dynamic from 'next/dynamic'

const ColorPicker = dynamic(() => import('react-color').then(mod => mod.ChromePicker), {
  ssr: false
})

// Update the useClientSideOnly hook
function useClientSideOnly() {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    // Remove cz-shortcut-listen attribute before mounting
    if (typeof document !== 'undefined') {
      const htmlElement = document.documentElement
      if (htmlElement.hasAttribute('cz-shortcut-listen')) {
        htmlElement.removeAttribute('cz-shortcut-listen')
      }
    }
    setMounted(true)
  }, [])
  
  return mounted
}

// Update the hook for handling the cz-shortcut-listen attribute
function useRemoveCzAttribute() {
  useEffect(() => {
    const removeAttribute = () => {
      if (typeof document !== 'undefined') {
        const htmlElement = document.documentElement
        if (htmlElement.hasAttribute('cz-shortcut-listen')) {
          htmlElement.removeAttribute('cz-shortcut-listen')
        }
      }
    }

    // Try immediately
    removeAttribute()

    // Also try after a short delay to catch any late additions
    const timeoutId = setTimeout(removeAttribute, 100)

    // Use MutationObserver to watch for attribute changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && mutation.attributeName === 'cz-shortcut-listen') {
          removeAttribute()
        }
      })
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['cz-shortcut-listen']
    })

    return () => {
      clearTimeout(timeoutId)
      observer.disconnect()
    }
  }, [])
}

// Add a new component to handle hydration
function HydrationHandler({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false)
  
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const htmlElement = document.documentElement
      if (htmlElement.hasAttribute('cz-shortcut-listen')) {
        htmlElement.removeAttribute('cz-shortcut-listen')
      }
    }
    setIsHydrated(true)
  }, [])

  if (!isHydrated) {
    return null
  }

  return <>{children}</>
}

// Add these types
type FontStyle = {
  name: string;
  family: string;
}

type WritingRecord = {
  text: string;
  color: string;
  font: string;
  fontSize: number;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  backgroundImage: string | null;
  backgroundOpacity: number;
  lineSpacing: number;
  timestamp: number;
  textTransform: 'none' | 'uppercase';
  textAlign: 'left' | 'center' | 'right' | 'justify';
}

// Add type for pen position
type PenPosition = {
  x: number;
  y: number;
}

// Add these types at the top with other types
type TextFormat = {
  size: 'normal' | 'big';
  align: 'left' | 'center' | 'right';
}

// Add this before the component definition
const fontStyles: FontStyle[] = [
  { name: "Segoe Script", family: "'Segoe Script', cursive, sans-serif" },
  { name: "Cursive", family: "cursive" },
  { name: "Handwriting", family: "'Dancing Script', cursive" },
  { name: "Elegant", family: "'Great Vibes', cursive" },
  { name: "Classic", family: "'Playfair Display', serif" },
  { name: "Calligraphy", family: "'Pinyon Script', cursive" },
  { name: "Brush", family: "'Permanent Marker', cursive" },
  { name: "Fancy", family: "'Tangerine', cursive" },
  { name: "Romantic", family: "'Parisienne', cursive" },
  { name: "Vintage", family: "'Alex Brush', cursive" },
  { name: "Modern", family: "'Montserrat', sans-serif" },
  { name: "Artistic", family: "'Satisfy', cursive" },
  { name: "Playful", family: "'Comic Neue', cursive" },
  { name: "Formal", family: "'Cormorant Garamond', serif" },
  { name: "Decorative", family: "'Lobster', cursive" },
  { name: "Stylish", family: "'Sacramento', cursive" },
  { name: "Whimsical", family: "'Indie Flower', cursive" },
  { name: "Bold Script", family: "'Abril Fatface', cursive" },
  { name: "Delicate", family: "'Rouge Script', cursive" },
  { name: "Casual", family: "'Caveat', cursive" },
  { name: "Signature", family: "'Mr De Haviland', cursive" },
  { name: "Flowing", family: "'Yellowtail', cursive" },
  { name: "Rustic", family: "'Amatic SC', cursive" },
  { name: "Elegant Alt", family: "'Petit Formal Script', cursive" },
  { name: "Traditional", family: "'Noto Serif', serif" }
]

function LoadingState() {
  return (
    <div className="flex flex-col lg:flex-row min-h-screen p-4 lg:p-8 bg-gray-50 gap-4 lg:gap-8">
      <div className="w-full lg:w-[320px] flex-shrink-0">
        <h1 className="text-2xl lg:text-3xl font-bold mb-4 lg:mb-8">Handwritten Animation</h1>
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded mb-4" />
          <div className="h-10 bg-gray-200 rounded mb-4" />
          <div className="h-10 bg-gray-200 rounded mb-4" />
          <div className="h-10 bg-gray-200 rounded mb-4" />
        </div>
      </div>
      <div className="w-full lg:flex-1 flex justify-center">
        <div className="bg-gray-200 rounded-lg w-full lg:w-[1080px] aspect-[1080/700]" />
      </div>
    </div>
  )
}

export default function HandwrittenAnimation() {
  const isMounted = useClientSideOnly()
  
  // Add this line near the top of your component
  useRemoveCzAttribute()

  // 1. First, all useState Hooks
  const [text, setText] = useState("This is a paragraph.\nIt will be written line by line.\nWatch how the pen moves between lines.")
  const [isAnimating, setIsAnimating] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [penVisible, setPenVisible] = useState(false)
  const [textColor, setTextColor] = useState("#000000")
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [selectedFont, setSelectedFont] = useState<FontStyle>({
    name: "Segoe Script",
    family: "'Segoe Script', cursive, sans-serif"
  })
  const [writingHistory, setWritingHistory] = useState<WritingRecord[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [fontSize, setFontSize] = useState(24)
  const [recordingQuality, setRecordingQuality] = useState('high')
  const [isBold, setIsBold] = useState(false)
  const [isItalic, setIsItalic] = useState(false)
  const [isUnderline, setIsUnderline] = useState(false)
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null)
  const [backgroundOpacity, setBackgroundOpacity] = useState(0.2)
  const [lineSpacing, setLineSpacing] = useState(1.2)
  const [textTransform, setTextTransform] = useState<'none' | 'uppercase'>('none')
  const [textAlign, setTextAlign] = useState<'left' | 'center' | 'right' | 'justify'>('left')
  const [handImage, setHandImage] = useState<HTMLImageElement | null>(null)

  // 2. All useRef Hooks
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])

  // 3. All other Hooks
  const penControls = useAnimation()

  // 4. Function definitions BEFORE useEffect hooks
  const saveWritingRecord = () => {
    const newRecord: WritingRecord = {
      text,
      color: textColor,
      font: selectedFont.name,
      fontSize,
      isBold,
      isItalic,
      isUnderline,
      backgroundImage,
      backgroundOpacity,
      lineSpacing,
      timestamp: Date.now(),
      textTransform,
      textAlign
    }
    setWritingHistory(prev => [newRecord, ...prev].slice(0, 10))
  }

  // 5. Then all useEffect Hooks
  useEffect(() => {
    if (!isAnimating || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setupCanvas(canvas, ctx);
    const startTime = performance.now();
    let animationFrame: number;
    setPenVisible(true);

    // Calculate total duration based on text length with faster speed
    const totalChars = text.length;
    const baseDuration = 4000; // Reduced base duration for short text
    const charsPerSecond = 4; // Faster writing speed (4 characters per second)
    const duration = Math.max(
      baseDuration,
      (totalChars / charsPerSecond) * 1000 // Convert to milliseconds
    );

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) * speed;
      const progress = Math.min(elapsed / duration, 1);

      const penPosition = drawText(ctx, progress);

      if (penPosition) {
        penControls.start({
          x: penPosition.x,
          y: penPosition.y,
          transition: { duration: 0.03 }, // Faster pen movement
        });
      }

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        // Animation complete
        setIsAnimating(false);
        setPenVisible(false);
        // Stop recording if active
        if (isRecording) {
          stopRecording();
        }
      }
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [isAnimating, text, speed, penControls, isMounted, isRecording]);

  useEffect(() => {
    if (!canvasRef.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    setupCanvas(canvas, ctx)
    drawText(ctx, 0)
  }, [text, isMounted])

  useEffect(() => {
    if (!isMounted) return
    const handleResize = () => {
      if (!canvasRef.current) return

      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      // Update canvas dimensions
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)

      // Reset canvas style dimensions
      canvas.style.width = `${canvas.offsetWidth}px`;
      canvas.style.height = `${canvas.offsetHeight}px`;

      // Redraw
      drawText(ctx, isAnimating ? 0 : 1)
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [isAnimating, text, isMounted])

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop()
      }
    }
  }, [])

  useEffect(() => {
    // Add this link tag to load Google Fonts
    const link = document.createElement('link')
    link.href = 'https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Permanent+Marker&family=Tangerine&family=Parisienne&family=Alex+Brush&family=Montserrat&family=Satisfy&family=Comic+Neue&family=Cormorant+Garamond&family=Lobster&family=Sacramento&family=Indie+Flower&family=Abril+Fatface&family=Rouge+Script&family=Caveat&family=Mr+De+Haviland&family=Yellowtail&family=Amatic+SC&family=Petit+Formal+Script&family=Noto+Serif&display=swap'
    link.rel = 'stylesheet'
    document.head.appendChild(link)

    return () => {
      document.head.removeChild(link)
    }
  }, [])

  // Update the hand image loading effect
  useEffect(() => {
    const loadHandImage = () => {
      const img = new window.Image()
      img.src = '/Writing hand.png'
      
      img.onload = () => {
        console.log('Hand image loaded successfully')
        setHandImage(img)
      }
      
      img.onerror = (error) => {
        console.error('Failed to load hand image:', error)
        // Try loading with a different path format
        img.src = 'Writing hand.png'
      }
    }

    loadHandImage()
  }, [])

  // Update the drawText function to handle long text better
  const drawText = (ctx: CanvasRenderingContext2D, progress: number): PenPosition | null => {
    const canvas = canvasRef.current
    if (!canvas) return null

    // Clear canvas with white background
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw background image if exists
    if (backgroundImage) {
      const img = new window.Image()
      img.crossOrigin = 'anonymous'
      
      // Create a promise to handle image loading
      const loadImage = () => {
        return new Promise((resolve) => {
          if (img.complete) {
            resolve(img)
          } else {
            img.onload = () => resolve(img)
            img.onerror = () => resolve(null)
          }
        })
      }

      // Set image source and handle loading
      img.src = backgroundImage
      loadImage().then((loadedImg) => {
        if (loadedImg) {
          drawBackgroundImage(ctx, loadedImg as HTMLImageElement)
          // Redraw text over background
          return drawTextContent(ctx, progress)
        }
        return null
      })
    }

    // If no background, just draw text
    const penPosition = drawTextContent(ctx, progress)

    // Draw hand image if pen is visible and we have the image
    if (penVisible && handImage && penPosition) {
      try {
        ctx.save()
        // Move to pen position
        ctx.translate(penPosition.x, penPosition.y)
        // Rotate 45 degrees
        ctx.rotate(Math.PI / 4)
        // Draw the hand image with a larger size
        ctx.drawImage(handImage, -30, -30, 60, 60)
        ctx.restore()
      } catch (error) {
        console.error('Error drawing hand image:', error)
      }
    }

    return penPosition
  }

  // Update the drawTextContent function
  const drawTextContent = (ctx: CanvasRenderingContext2D, progress: number): PenPosition | null => {
    const fontWeight = isBold ? 'bold' : 'normal'
    const fontStyle = isItalic ? 'italic' : 'normal'

    // Update padding and dimensions to use full canvas width
    const padding = 60; // Reduced padding for better coverage
    const maxWidth = 1920 - (padding * 2); // Use full canvas width
    const maxHeight = 1080 - (padding * 2); // Use full canvas height with equal padding
    const startY = padding + fontSize;

    // Function to parse text formatting tags
    function parseFormatting(text: string): { text: string, format: TextFormat }[] {
        const result: { text: string, format: TextFormat }[] = []
        let currentIndex = 0

        // Split the text by newlines and process each line
        const lines = text.split('\n')
        
        lines.forEach((line, lineIndex) => {
            let currentLineIndex = 0
            
            while (currentLineIndex < line.length) {
                // Find next tag
                const tagStart = line.indexOf('<', currentLineIndex)
                
                if (tagStart === -1) {
                    // No more tags, add remaining text with normal formatting
                    if (currentLineIndex < line.length) {
                        result.push({
                            text: line.slice(currentLineIndex),
                            format: { size: 'normal', align: 'left' }
                        })
                    }
                    break
                }

                // Add text before tag with normal formatting
                if (tagStart > currentLineIndex) {
                    result.push({
                        text: line.slice(currentLineIndex, tagStart),
                        format: { size: 'normal', align: 'left' }
                    })
                }

                const tagEnd = line.indexOf('>', tagStart)
                if (tagEnd === -1) break // Malformed tag

                const tag = line.slice(tagStart + 1, tagEnd).toLowerCase();
                const closingTag = `</${tag}>`;
                const closingTagIndex = line.indexOf(closingTag, tagEnd)
                
                if (closingTagIndex === -1) {
                    // Treat unclosed tag as normal text
                    result.push({
                        text: line.slice(tagStart, tagEnd + 1),
                        format: { size: 'normal', align: 'left' }
                    })
                    currentLineIndex = tagEnd + 1
                    continue
                }

                const content = line.slice(tagEnd + 1, closingTagIndex)
                const format: TextFormat = { size: 'normal', align: 'left' }

                // Set format based on tag
                switch (tag) {
                    case 'big':
                        format.size = 'big'
                        break
                    case 'left':
                        format.align = 'left'
                        break
                    case 'right':
                        format.align = 'right'
                        break
                    case 'medial':
                        format.align = 'center'
                        break
                }

                result.push({ text: content, format })
                currentLineIndex = closingTagIndex + closingTag.length
            }

            // Add single newline between lines (except for the last line)
            if (lineIndex < lines.length - 1) {
                result.push({
                    text: '\n',
                    format: { size: 'normal', align: 'left' }
                })
            }
        })

        return result
    }

    // Function to wrap text with formatting
    function wrapText(formattedText: { text: string, format: TextFormat }[]): { text: string, format: TextFormat, x: number }[] {
        const lines: { text: string, format: TextFormat, x: number }[] = []
        
        formattedText.forEach(({ text, format }) => {
            // Handle newline character directly
            if (text === '\n') {
                lines.push({ text: '', format, x: padding })
                return
            }

            const words = text.split(/\s+/)
            let currentLine = ''
            
            // Set font size based on format
            const currentFontSize = format.size === 'big' ? fontSize * 1.5 : fontSize
            ctx.font = `${fontStyle} ${fontWeight} ${currentFontSize}px ${selectedFont.family}`;

            let word: string;
            for (word of words) {
                if (!word) continue;
                
                let testLine = currentLine ? `${currentLine} ${word}` : word;
                const metrics = ctx.measureText(testLine)

                if (metrics.width > maxWidth) {
                    if (currentLine) {
                        const x = calculateXPosition(currentLine, format.align, maxWidth)
                        lines.push({ text: currentLine, format, x })
                        currentLine = word
                    } else {
                        // Handle words longer than maxWidth
                        const x = calculateXPosition(word, format.align, maxWidth)
                        lines.push({ text: word, format, x })
                        currentLine = ''
                    }
                } else {
                    currentLine = testLine
                }
            }

            if (currentLine) {
                const x = calculateXPosition(currentLine, format.align, maxWidth)
                lines.push({ text: currentLine, format, x })
            }
        })
      
      return lines
    }

    // Helper function to calculate x position based on alignment
    function calculateXPosition(text: string, align: string, maxWidth: number): number {
        const metrics = ctx.measureText(text)
        switch (align) {
            case 'right':
                return padding + maxWidth - metrics.width
            case 'center':
                return padding + (maxWidth - metrics.width) / 2
            default: // left
                return padding
        }
    }

    // Update the line height calculation to be more natural
    const getLineHeight = (format: TextFormat) => {
        const currentFontSize = format.size === 'big' ? fontSize * 1.5 : fontSize
        return currentFontSize * lineSpacing // Use lineSpacing multiplier
    }

    // Parse and wrap text
    const formattedText = parseFormatting(text)
    const wrappedLines = wrapText(formattedText)

    // Calculate total characters and visible characters
    const totalChars = wrappedLines.reduce((sum, line) => sum + line.text.length + 1, 0);
    const visibleChars = Math.floor(totalChars * progress);

    // Calculate maximum visible lines that can fit in the canvas
    const maxVisibleLines = Math.floor((maxHeight - startY) / (fontSize * lineSpacing));

    // Find the current line being written
    let currentLineIndex = 0;
    let accumulatedChars = 0;
    
    for (let i = 0; i < wrappedLines.length; i++) {
      if (accumulatedChars + wrappedLines[i].text.length >= visibleChars) {
        currentLineIndex = i;
        break;
      }
      accumulatedChars += wrappedLines[i].text.length + 1;
    }

    // Calculate which lines to show
    let startIndex = Math.max(0, currentLineIndex - maxVisibleLines + 1);
    let endIndex = Math.min(startIndex + maxVisibleLines, wrappedLines.length);

    // Draw visible lines
    let charCount = 0;
    let penPosition: PenPosition | null = null;
    let currentY = startY;

    // Skip chars from hidden lines
    for (let i = 0; i < startIndex; i++) {
      charCount += wrappedLines[i].text.length + 1;
    }

    // Draw visible lines
    for (let i = startIndex; i < endIndex; i++) {
      const line = wrappedLines[i];
      const lineHeight = getLineHeight(line.format);

      // Handle empty lines
      if (line.text === '') {
        currentY += lineHeight * 0.5;
        charCount += 1;
        continue;
      }

      // Set font for current line
      const currentFontSize = line.format.size === 'big' ? fontSize * 1.5 : fontSize;
      ctx.font = `${fontStyle} ${fontWeight} ${currentFontSize}px ${selectedFont.family}`;
      ctx.fillStyle = textColor;

      if (charCount + line.text.length <= visibleChars) {
        // Draw complete line
        ctx.fillText(line.text, line.x, currentY);
        if (isUnderline) {
          drawUnderline(line.text, line.x, currentY);
        }
        charCount += line.text.length + 1;
      } else if (charCount < visibleChars) {
        // Draw partial line
        const charsToShow = visibleChars - charCount;
        const visibleText = line.text.substring(0, charsToShow);
        ctx.fillText(visibleText, line.x, currentY);
        if (isUnderline) {
          drawUnderline(visibleText, line.x, currentY);
        }

        // Calculate pen position
        const partialWidth = ctx.measureText(visibleText).width;
        penPosition = {
          x: line.x + partialWidth,
          y: currentY - 5 + Math.sin(progress * 8) * 2
        };
        break;
      }

      currentY += lineHeight;
    }

    // Helper function to draw underline
    function drawUnderline(text: string, x: number, y: number) {
        const metrics = ctx.measureText(text)
        const underlineY = y + 3
        ctx.beginPath()
        ctx.lineWidth = Math.max(1, fontSize / 16)
        ctx.moveTo(x, underlineY)
        ctx.lineTo(x + metrics.width, underlineY)
        ctx.stroke()
    }

    return penPosition;
  }

  // Add helper function to draw background image
  const drawBackgroundImage = (ctx: CanvasRenderingContext2D, img: HTMLImageElement) => {
    ctx.save()
    
    // Set proper alpha but disable image smoothing for sharper images
    ctx.globalAlpha = backgroundOpacity
    ctx.imageSmoothingEnabled = false // Disable smoothing for sharper images
    
    // Set fixed dimensions
    const imgWidth = 500
    const imgHeight = 500
    
    // Calculate exact center position
    const x = (ctx.canvas.width - imgWidth) / 2
    const y = (ctx.canvas.height - imgHeight) / 2

    // Draw the image at fixed size and exact center
    ctx.drawImage(img, x, y, imgWidth, imgHeight)
    
    // Draw a border to show the exact center position (optional)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'
    ctx.lineWidth = 1
    ctx.strokeRect(x, y, imgWidth, imgHeight)
    
    ctx.restore()
  }

  // Function to setup canvas dimensions
  const setupCanvas = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
    if (!isMounted) return
    
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    
    // Set canvas dimensions to match the container
    canvas.width = 1920 * dpr
    canvas.height = 1080 * dpr
    ctx.scale(dpr, dpr)

    // Set display size
    canvas.style.width = '1920px'
    canvas.style.height = '1080px'

    // Clear and set white background
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  // Update startAnimation to save record when animation completes
  const startAnimation = () => {
    if (isAnimating) return

    // Reset canvas
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setIsAnimating(true)
    setPenVisible(true) // Ensure pen is visible when animation starts
    saveWritingRecord()
  }

  // Function to handle automatic line breaks for long paragraphs
  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
  }

  // Add this function to handle video download
  const downloadVideo = (blob: Blob) => {
    try {
      // Create a timestamp for the filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const quality = recordingQuality.toUpperCase();
      const filename = `handwriting-${quality}-${timestamp}.webm`;

      // Create download link
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      document.body.appendChild(a)
      a.style.display = 'none'
      a.href = url
      a.download = filename

      // Trigger download
      a.click()

      // Cleanup
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Download error:', error)
      alert('Failed to download the video. Please try again.')
    }
  }

  // Add this function to check supported codecs
  const getSupportedMimeType = () => {
    const types = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ]
    return types.find(type => MediaRecorder.isTypeSupported(type)) || 'video/webm'
  }

  // Update the getRecordingSettings function to be more dynamic
  const getRecordingSettings = (quality: string) => {
    // Get the actual canvas size
    const canvas = canvasRef.current
    const baseWidth = canvas?.width || 1920
    const baseHeight = canvas?.height || 1080
    const aspectRatio = baseWidth / baseHeight

    // Calculate dimensions based on quality while maintaining aspect ratio
    const getScaledDimensions = (targetWidth: number) => {
      const width = Math.min(targetWidth, baseWidth * 2) // Don't scale up too much
      const height = Math.round(width / aspectRatio)
      return { width, height }
    }

    switch (quality) {
      case 'ultra': {
        const { width, height } = getScaledDimensions(3840) // 4K
        return {
          width,
          height,
          bitrate: 20000000,
          fps: 60,
          scale: width / baseWidth
        }
      }
      case 'high': {
        const { width, height } = getScaledDimensions(1920) // 1080p
        return {
          width,
          height,
          bitrate: 8000000,
          fps: 60,
          scale: width / baseWidth
        }
      }
      case 'medium': {
        const { width, height } = getScaledDimensions(1280) // 720p
        return {
          width,
          height,
          bitrate: 5000000,
          fps: 30,
          scale: width / baseWidth
        }
      }
      case 'low': {
        const { width, height } = getScaledDimensions(854) // 480p
        return {
          width,
          height,
          bitrate: 2500000,
          fps: 30,
          scale: width / baseWidth
        }
      }
      default: {
        const { width, height } = getScaledDimensions(1920) // Default to 1080p
        return {
          width,
          height,
          bitrate: 8000000,
          fps: 60,
          scale: width / baseWidth
        }
      }
    }
  }

  // Update the startRecording function
  const startRecording = async () => {
    if (!canvasRef.current) return;

    try {
      const settings = getRecordingSettings(recordingQuality);
      const recordCanvas = document.createElement('canvas');
      
      recordCanvas.width = settings.width;
      recordCanvas.height = settings.height;
      
      const recordCtx = recordCanvas.getContext('2d', {
        alpha: false,
        desynchronized: true,
      });
      if (!recordCtx) return;

      // Setup canvas stream with optimized frame rate
      const canvasStream = recordCanvas.captureStream(settings.fps);

      // Create media recorder with optimized settings
      const mediaRecorder = new MediaRecorder(canvasStream, {
        mimeType: getSupportedMimeType(),
        videoBitsPerSecond: settings.bitrate
      });

      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      // Handle recording data with optimized chunk size
      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        try {
          if (chunksRef.current.length === 0) {
            throw new Error('No data was recorded');
          }

          const blob = new Blob(chunksRef.current, { 
            type: getSupportedMimeType()
          });

          if (blob.size === 0) {
            throw new Error('Recorded file is empty');
          }

          downloadVideo(blob);
          chunksRef.current = [];
          
          // Stop all tracks
          canvasStream.getTracks().forEach(track => track.stop());
        } catch (error) {
          console.error('Error creating video:', error);
          alert('Failed to create video. Please try again.');
        }
      };

      // Start recording with optimized chunk size
      mediaRecorder.start(1000); // Capture data every second for better performance
      setIsRecording(true);

      // Then start animation
      startAnimation();

      // Optimize frame capture
      let lastFrameTime = 0;
      const frameInterval = 1000 / settings.fps;

      function captureFrame(timestamp: number) {
        if (!canvasRef.current || !recordCtx) return;

        // Limit frame rate
        if (timestamp - lastFrameTime < frameInterval) {
          if (mediaRecorderRef.current?.state === 'recording') {
            requestAnimationFrame(captureFrame);
          }
          return;
        }

        lastFrameTime = timestamp;

        // Clear the recording canvas
        recordCtx.fillStyle = '#FFFFFF';
        recordCtx.fillRect(0, 0, settings.width, settings.height);

        // Copy current canvas to recording canvas with proper scaling
        recordCtx.drawImage(canvasRef.current, 0, 0, settings.width, settings.height);
        
        if (mediaRecorderRef.current?.state === 'recording') {
          requestAnimationFrame(captureFrame);
        }
      }

      // Start capturing frames
      requestAnimationFrame(captureFrame);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to start recording. Please try again.');
      setIsRecording(false);
    }
  };

  // Update the stopRecording function
  const stopRecording = () => {
    try {
      if (mediaRecorderRef.current?.state === 'recording') {
        // Stop the recorder
        mediaRecorderRef.current.stop();
        setIsRecording(false);

        // Stop all tracks
        if (mediaRecorderRef.current.stream) {
          mediaRecorderRef.current.stream.getTracks().forEach(track => {
            track.stop();
          });
        }
      }
    } catch (error) {
      console.error('Error stopping recording:', error);
      alert('Failed to stop recording. Please try again.');
      setIsRecording(false);
    }
  };

  // Update the isRecordingSupported function
  const isRecordingSupported = () => {
    return typeof window !== 'undefined' && 
      'MediaRecorder' in window && 
      'captureStream' in HTMLCanvasElement.prototype &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function';
  };

  // Update your component's loading check
  if (!isMounted) {
    return <LoadingState />
  }

  const handleBackgroundUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result
        if (typeof result === 'string') {
          setBackgroundImage(result)
        }
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Top Row - Controls */}
      <div className="w-full border-b border-gray-200 bg-white">
        <div className="max-w-[1920px] mx-auto p-4 lg:p-8">
          <h1 className="text-3xl font-bold mb-8">Handwritten Animation</h1>
          <div className="flex flex-wrap gap-4">
            <div className="w-[320px] flex-shrink-0">
              <div className="space-y-4">
                <div>
                  <Textarea
                    value={text}
                    onChange={handleTextChange}
                    placeholder="Enter text to animate line by line..."
                    className="min-h-[120px] w-full resize-y"
                    style={{ maxHeight: '400px' }}
                    disabled={isAnimating}
                  />
                  
                  {/* Add the new hint section */}
                  <div className="mt-2 p-3 bg-blue-50 rounded-md border border-blue-200">
                    <h3 className="text-sm font-semibold text-blue-800 mb-2">Formatting Tags:</h3>
                    <div className="space-y-1 text-sm text-blue-700">
                      <p><code>&lt;big&gt;text&lt;/big&gt;</code> - Makes text larger</p>
                      <p><code>&lt;left&gt;text&lt;/left&gt;</code> - Aligns text to the left</p>
                      <p><code>&lt;right&gt;text&lt;/right&gt;</code> - Aligns text to the right</p>
                      <p><code>&lt;medial&gt;text&lt;/medial&gt;</code> - Centers the text</p>
                    </div>
                    <p className="mt-2 text-xs text-blue-600">
                      Example: <code>&lt;big&gt;Title&lt;/big&gt;</code><br />
                      <code>&lt;medial&gt;This is centered text&lt;/medial&gt;</code>
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Font Style</label>
                  <Select
                    value={selectedFont.name}
                    onValueChange={(value) => {
                      const font = fontStyles.find(f => f.name === value)
                      if (font) setSelectedFont(font)
                    }}
                    disabled={isAnimating}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select font style" />
                    </SelectTrigger>
                    <SelectContent>
                      {fontStyles.map((font) => (
                        <SelectItem key={font.name} value={font.name}>
                          {font.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="w-[320px] flex-shrink-0">
              <div className="space-y-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Font Size</label>
                  <div className="flex items-center gap-2">
                    <Slider
                      value={[fontSize]}
                      min={12}
                      max={48}
                      step={1}
                      onValueChange={(value) => setFontSize(value[0])}
                      disabled={isAnimating}
                    />
                    <span className="min-w-[3ch] text-sm">{fontSize}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Line Spacing</label>
                  <div className="flex items-center gap-2">
                    <Slider
                      value={[lineSpacing]}
                      min={0.8}
                      max={2.5}
                      step={0.1}
                      onValueChange={(value) => setLineSpacing(value[0])}
                      disabled={isAnimating}
                    />
                    <span className="min-w-[3ch] text-sm">{lineSpacing.toFixed(1)}×</span>
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span>Compact</span>
                    <span>Spacious</span>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Text Style</label>
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <Button
                      variant={isBold ? "default" : "outline"}
                      onClick={() => setIsBold(!isBold)}
                      disabled={isAnimating}
                      className="flex items-center justify-center"
                    >
                      <span className="font-bold">Bold</span>
                    </Button>
                    <Button
                      variant={isItalic ? "default" : "outline"}
                      onClick={() => setIsItalic(!isItalic)}
                      disabled={isAnimating}
                      className="flex items-center justify-center"
                    >
                      <span className="italic">Italic</span>
                    </Button>
                    <Button
                      variant={isUnderline ? "default" : "outline"}
                      onClick={() => setIsUnderline(!isUnderline)}
                      disabled={isAnimating}
                      className="flex items-center justify-center"
                    >
                      <span className="underline">Underline</span>
                    </Button>
                    <Button
                      variant={textTransform === 'uppercase' ? "default" : "outline"}
                      onClick={() => setTextTransform(prev => prev === 'uppercase' ? 'none' : 'uppercase')}
                      disabled={isAnimating}
                      className="flex items-center justify-center"
                    >
                      <span className="uppercase">Caps</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-[320px] flex-shrink-0">
              <div className="space-y-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Text Alignment</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={textAlign === 'left' ? "default" : "outline"}
                      onClick={() => setTextAlign('left')}
                      disabled={isAnimating}
                      className="flex items-center justify-center gap-2"
                    >
                      <AlignLeft className="w-4 h-4" />
                      Left
                    </Button>
                    <Button
                      variant={textAlign === 'center' ? "default" : "outline"}
                      onClick={() => setTextAlign('center')}
                      disabled={isAnimating}
                      className="flex items-center justify-center gap-2"
                    >
                      <AlignCenter className="w-4 h-4" />
                      Center
                    </Button>
                    <Button
                      variant={textAlign === 'right' ? "default" : "outline"}
                      onClick={() => setTextAlign('right')}
                      disabled={isAnimating}
                      className="flex items-center justify-center gap-2"
                    >
                      <AlignRight className="w-4 h-4" />
                      Right
                    </Button>
                    <Button
                      variant={textAlign === 'justify' ? "default" : "outline"}
                      onClick={() => setTextAlign('justify')}
                      disabled={isAnimating}
                      className="flex items-center justify-center gap-2"
                    >
                      <AlignJustify className="w-4 h-4" />
                      Justify
                    </Button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Text Color</label>
                  <div className="relative">
                    <button
                      className="w-full h-10 rounded-md border border-input flex items-center justify-between px-3"
                      onClick={() => setShowColorPicker(!showColorPicker)}
                      disabled={isAnimating}
                    >
                      <span>Select Color</span>
                      <div
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: textColor }}
                      />
                    </button>
                    {showColorPicker && (
                      <div className="absolute z-50 mt-2">
                        <div
                          className="fixed inset-0"
                          onClick={() => setShowColorPicker(false)}
                        />
                        <ColorPicker
                          color={textColor}
                          onChange={(color) => setTextColor(color.hex)}
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Background Image</label>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleBackgroundUpload}
                        className="hidden"
                        id="background-upload"
                        disabled={isAnimating}
                      />
                      <Button
                        onClick={() => document.getElementById('background-upload')?.click()}
                        disabled={isAnimating}
                        variant="outline"
                        className="flex-1"
                      >
                        Upload Image
                      </Button>
                      {backgroundImage && (
                        <Button
                          onClick={() => setBackgroundImage(null)}
                          variant="destructive"
                          size="icon"
                        >
                          <span className="sr-only">Remove background</span>
                          ×
                        </Button>
                      )}
                    </div>
                    
                    {backgroundImage && (
                      <div className="space-y-2">
                        <label className="block text-sm">Background Opacity</label>
                        <Slider
                          value={[backgroundOpacity]}
                          min={0}
                          max={1}
                          step={0.1}
                          onValueChange={(value) => setBackgroundOpacity(value[0])}
                          disabled={isAnimating}
                        />
                        <div className="flex justify-between text-xs">
                          <span>Transparent</span>
                          <span>Solid</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="w-[320px] flex-shrink-0">
              <div className="space-y-4">
                <div className="flex gap-4 mb-4">
                  <Button onClick={startAnimation} disabled={isAnimating} className="w-full">
                    {isAnimating ? "Animating..." : "Animate"}
                  </Button>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Animation Speed</label>
                  <Slider
                    value={[speed]}
                    min={0.5}
                    max={3}
                    step={0.1}
                    onValueChange={(value) => setSpeed(value[0])}
                    disabled={isAnimating}
                  />
                  <div className="flex justify-between text-xs mt-1">
                    <span>Slower</span>
                    <span>Faster</span>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Recording</label>
                  <div className="flex gap-2">
                    <Button
                      onClick={startRecording}
                      disabled={isRecording || isAnimating || !isRecordingSupported()}
                      className="flex-1 flex items-center gap-2"
                      variant="outline"
                    >
                      <Video className="w-4 h-4" />
                      {!isRecordingSupported() ? 'Recording Not Supported' : 'Record Animation'}
                    </Button>
                    {isRecording && (
                      <Button
                        onClick={stopRecording}
                        className="flex items-center gap-2"
                        variant="destructive"
                      >
                        <StopCircle className="w-4 h-4" />
                        Stop
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Records the animation and saves it as a video file
                  </p>
                </div>

                <div className="mb-2">
                  <label className="block text-sm font-medium mb-2">Recording Quality</label>
                  <Select
                    value={recordingQuality}
                    onValueChange={setRecordingQuality}
                    disabled={isRecording}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select quality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ultra">Ultra HD (4K)</SelectItem>
                      <SelectItem value="high">Full HD (1080p)</SelectItem>
                      <SelectItem value="medium">HD (720p)</SelectItem>
                      <SelectItem value="low">SD (480p)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Animation Canvas */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <div className="max-w-[1920px] mx-auto p-4 lg:p-8">
          <div className="relative w-[1920px] h-[1080px] bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden mx-auto">
            <div className="relative w-full h-full">
              <canvas 
                ref={canvasRef} 
                className="absolute inset-0"
                style={{
                  width: '1920px',
                  height: '1080px',
                  display: 'block'
                }}
              />

              {isRecording && (
                <div className="absolute top-4 right-4 flex items-center gap-2 bg-red-500 text-white px-3 py-1 rounded-full">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  Recording
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}