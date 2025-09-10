"use client"

import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { ChevronLeft, ChevronRight, X } from "lucide-react"

interface PropertyGalleryProps {
  images: {
    interior: string[]
    exterior: string[]
    balcony: string[]
  }
  title: string
}

export function PropertyGallery({ images, title }: PropertyGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<"interior" | "exterior" | "balcony">("exterior")
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)

  const allImages = [...images.exterior, ...images.interior, ...images.balcony]
  const currentCategoryImages = images[selectedCategory]

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % currentCategoryImages.length)
  }

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + currentCategoryImages.length) % currentCategoryImages.length)
  }

  const openGallery = (category: "interior" | "exterior" | "balcony", index: number) => {
    setSelectedCategory(category)
    setSelectedImageIndex(index)
    setIsGalleryOpen(true)
  }

  if (allImages.length === 0) {
    return (
      <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground">No images available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative">
        <Image
          src={allImages[0] || "/placeholder.svg"}
          alt={title}
          width={800}
          height={400}
          className="w-full h-64 md:h-96 object-cover rounded-lg cursor-pointer"
          onClick={() => openGallery("exterior", 0)}
        />
        {allImages.length > 1 && (
          <div className="absolute bottom-4 right-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => openGallery("exterior", 0)}
              className="bg-black/50 text-white hover:bg-black/70"
            >
              View All {allImages.length} Photos
            </Button>
          </div>
        )}
      </div>

      {/* Image Categories */}
      <div className="space-y-3">
        {(["exterior", "interior", "balcony"] as const).map((category) => {
          const categoryImages = images[category]
          if (categoryImages.length === 0) return null

          return (
            <div key={category} className="space-y-2">
              <h4 className="font-medium capitalize">
                {category} Photos ({categoryImages.length})
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {categoryImages.slice(0, 4).map((image, index) => (
                  <div key={index} className="relative">
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`${title} ${category} ${index + 1}`}
                      width={200}
                      height={150}
                      className="w-full h-24 object-cover rounded cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => openGallery(category, index)}
                    />
                    {index === 3 && categoryImages.length > 4 && (
                      <div
                        className="absolute inset-0 bg-black/50 rounded flex items-center justify-center cursor-pointer"
                        onClick={() => openGallery(category, index)}
                      >
                        <span className="text-white font-medium">+{categoryImages.length - 4}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Gallery Modal */}
      <Dialog open={isGalleryOpen} onOpenChange={setIsGalleryOpen}>
        <DialogContent className="max-w-4xl w-full h-[80vh] p-0">
          <div className="relative w-full h-full bg-black rounded-lg overflow-hidden">
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
              onClick={() => setIsGalleryOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>

            {currentCategoryImages.length > 0 && (
              <>
                <Image
                  src={currentCategoryImages[selectedImageIndex] || "/placeholder.svg"}
                  alt={`${title} ${selectedCategory} ${selectedImageIndex + 1}`}
                  fill
                  className="object-contain"
                />

                {currentCategoryImages.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20"
                      onClick={prevImage}
                    >
                      <ChevronLeft className="h-6 w-6" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20"
                      onClick={nextImage}
                    >
                      <ChevronRight className="h-6 w-6" />
                    </Button>
                  </>
                )}

                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded">
                  {selectedImageIndex + 1} of {currentCategoryImages.length} - {selectedCategory}
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
