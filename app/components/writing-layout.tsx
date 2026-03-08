import { Dancing_Script, Great_Vibes, Playfair_Display } from "next/font/google"

const dancingScript = Dancing_Script({ subsets: ["latin"] })
const greatVibes = Great_Vibes({ weight: "400", subsets: ["latin"] })
const playfair = Playfair_Display({ subsets: ["latin"] })

export default function WritingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="writing-container" style={{ height: '700px' }}>
      <div className="writing-area custom-scrollbar">
        {children}
      </div>
    </div>
  )
}
