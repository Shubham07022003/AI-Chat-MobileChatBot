import { FileText, Image } from 'lucide-react'

interface FilePreviewProps {
  fileUrl: string
  fileName?: string
  fileType?: string
  size?: 'xs' | 'sm' | 'md'
}

export default function FilePreview({ fileUrl, fileName, fileType, size = 'md' }: FilePreviewProps) {
  const isImage = fileType?.startsWith('image/')
  
  const sizeClasses = {
    xs: 'w-8 h-8',
    sm: 'w-12 h-12',
    md: 'w-16 h-16'
  }
  
  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6'
  }

  if (isImage) {
    return (
      <div className={`${sizeClasses[size]} rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800`}>
        <img
          src={fileUrl || "/placeholder.svg"}
          alt={fileName}
          className="w-full h-full object-cover"
        />
      </div>
    )
  }

  return (
    <div className={`${sizeClasses[size]} rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center`}>
      {fileName?.endsWith('.pdf') ? (
        <FileText className={`${iconSizes[size]} text-red-500`} />
      ) : (
        <Image className={`${iconSizes[size]} text-gray-500 dark:text-gray-400`} />
      )}
    </div>
  )
}
