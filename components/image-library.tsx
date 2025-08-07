import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Download, ImageIcon } from 'lucide-react'

interface ImageLibraryProps {
  images: Array<{
    id: string
    url: string
    prompt: string
    timestamp: Date | string
  }>
}

export default function ImageLibrary({ images }: ImageLibraryProps) {
  const handleDownload = (imageUrl: string, prompt: string) => {
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = `ai-generated-${prompt.slice(0, 20).replace(/\s+/g, '-')}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (images.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No generated images</h3>
          <p className="text-gray-500 dark:text-gray-400">Images you generate will appear here</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Generated Images</h2>
      
      <div className="grid grid-cols-2 gap-3">
        {images.map((image) => (
          <Card key={image.id} className="border border-gray-200 dark:border-gray-700">
            <CardContent className="p-2">
              <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden mb-2">
                <img
                  src={image.url || "/placeholder.svg"}
                  alt={image.prompt}
                  className="w-full h-full object-cover"
                />
              </div>
              
              <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2 mb-2">
                {image.prompt}
              </p>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {image.timestamp instanceof Date 
                    ? image.timestamp.toLocaleDateString()
                    : new Date(image.timestamp).toLocaleDateString()
                  }
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownload(image.url, image.prompt)}
                >
                  <Download className="w-3 h-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
