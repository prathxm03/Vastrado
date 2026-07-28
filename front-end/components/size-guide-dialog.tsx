"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Ruler } from 'lucide-react'

const SIZE_CHART = [
  { size: 'XS (32)', bust: '32"', waist: '26"', hip: '36"', length: '42"' },
  { size: 'S (36)', bust: '36"', waist: '30"', hip: '40"', length: '43"' },
  { size: 'M (38)', bust: '38"', waist: '32"', hip: '42"', length: '44"' },
  { size: 'L (40)', bust: '40"', waist: '34"', hip: '44"', length: '44.5"' },
  { size: 'XL (42)', bust: '42"', waist: '36"', hip: '46"', length: '45"' },
  { size: 'XXL (44)', bust: '44"', waist: '38"', hip: '48"', length: '45"' },
  { size: 'Free Size', bust: '34" - 42"', waist: '28" - 38"', hip: '38" - 46"', length: '44" - 46"' },
]

export function SizeGuideDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="text-sm font-medium text-amber-700 hover:text-orange-600 hover:underline inline-flex items-center gap-1.5 mt-2 transition-colors cursor-pointer"
        >
          <Ruler className="h-4 w-4" />
          <span>Size Guide - Find Your Perfect Fit</span>
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif font-bold text-foreground flex items-center gap-2">
            <Ruler className="h-5 w-5 text-amber-600" />
            Ethnic Wear Size Guide
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Standard Indian ready-to-wear sizing reference chart (dimensions in inches).
          </DialogDescription>
        </DialogHeader>

        {/* Measuring Note */}
        <div className="bg-amber-50/80 border border-amber-200/60 p-3.5 rounded-lg text-xs space-y-1 text-amber-950">
          <p className="font-semibold text-amber-900">How to measure:</p>
          <p>• <span className="font-semibold">Bust:</span> Measure around the fullest part of your chest.</p>
          <p>• <span className="font-semibold">Waist:</span> Measure around your natural waistline.</p>
          <p>• <span className="font-semibold">Hip:</span> Measure around the fullest part of your hips.</p>
        </div>

        {/* Size Chart Table */}
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm text-left">
            <thead className="bg-amber-100/60 text-amber-950 font-semibold text-xs uppercase">
              <tr>
                <th scope="col" className="px-4 py-3">Size</th>
                <th scope="col" className="px-4 py-3">Bust (in)</th>
                <th scope="col" className="px-4 py-3">Waist (in)</th>
                <th scope="col" className="px-4 py-3">Hip (in)</th>
                <th scope="col" className="px-4 py-3">Length (in)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SIZE_CHART.map((row) => (
                <tr key={row.size} className="hover:bg-muted/40 transition-colors">
                  <th scope="row" className="px-4 py-2.5 font-bold text-foreground whitespace-nowrap">
                    {row.size}
                  </th>
                  <td className="px-4 py-2.5 text-muted-foreground">{row.bust}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{row.waist}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{row.hip}</td>
                  <td className="px-4 py-2.5 text-muted-foreground">{row.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  )
}
