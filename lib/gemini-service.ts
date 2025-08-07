import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || '')

export interface GeminiMessage {
  role: 'user' | 'model'
  parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>
}

export class GeminiService {
  private static getModel(modelType: string) {
    // Map model types to actual Gemini models
    const modelMap: { [key: string]: string } = {
      'gemini-pro': 'gemini-1.5-flash',
      'gemini-vision': 'gemini-1.5-flash',
      'gemini-1.5-pro': 'gemini-1.5-pro',
      'gemini-1.5-flash': 'gemini-1.5-flash'
    }
    
    const actualModel = modelMap[modelType] || 'gemini-1.5-flash'
    return genAI.getGenerativeModel({ model: actualModel })
  }

  static async generateText(
    prompt: string, 
    modelType: string = 'gemini-pro',
    chatHistory: GeminiMessage[] = [],
    imageFile?: File
  ): Promise<{ text: string; error?: string }> {
    try {
      console.log('Generating text with model:', modelType)
      
      const model = this.getModel(modelType)
      
      // Prepare the message parts
      const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = []
      
      // Add image if provided
      if (imageFile) {
        console.log('Processing image for Gemini model:', imageFile.name)
        
        // Validate image type
        if (!imageFile.type.startsWith('image/')) {
          throw new Error('Only image files are supported for vision analysis')
        }
        
        // Validate image size (max 20MB for Gemini)
        const maxSize = 20 * 1024 * 1024 // 20MB
        if (imageFile.size > maxSize) {
          throw new Error('Image file is too large. Maximum size is 20MB.')
        }
        
        const imageData = await this.fileToBase64(imageFile)
        parts.push({
          inlineData: {
            mimeType: imageFile.type,
            data: imageData
          }
        })
        
        console.log('Image processed successfully for Gemini')
      }
      
      // Add text prompt
      if (prompt.trim()) {
        parts.push({ text: prompt })
      } else if (imageFile) {
        // If no text provided but image is uploaded, ask for analysis
        parts.push({ text: "Please analyze this image and describe what you see in detail." })
      }
      
      let result
      
      if (chatHistory.length > 0 && !imageFile) {
        // Use chat session for conversation context (text only)
        console.log('Using chat session with history')
        const chat = model.startChat({
          history: chatHistory,
          generationConfig: {
            maxOutputTokens: 2048,
            temperature: 0.7,
            topP: 0.8,
            topK: 10,
          },
        })
        
        result = await chat.sendMessage(parts)
      } else {
        // Single message generation (or with image)
        console.log('Generating single message with content')
        result = await model.generateContent({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            maxOutputTokens: 2048,
            temperature: 0.7,
            topP: 0.8,
            topK: 10,
          },
        })
      }
      
      const response = await result.response
      const text = response.text()
      
      if (!text || text.trim().length === 0) {
        throw new Error('Gemini returned an empty response')
      }
      
      console.log('Gemini response generated successfully')
      return { text }
      
    } catch (error: any) {
      console.error('Gemini API error:', error)
      
      let errorMessage = 'Failed to generate response'
      
      if (error.message && error.message.includes('API_KEY')) {
        errorMessage = 'Invalid or missing Gemini API key. Please check your NEXT_PUBLIC_GEMINI_API_KEY.'
      } else if (error.message && error.message.includes('quota')) {
        errorMessage = 'API quota exceeded. Please check your Gemini API usage limits.'
      } else if (error.message && error.message.includes('safety')) {
        errorMessage = 'Content was blocked by safety filters. Please try a different prompt or image.'
      } else if (error.message && error.message.includes('not found')) {
        errorMessage = 'Model not found. Using updated Gemini model names.'
      } else if (error.message && error.message.includes('PERMISSION_DENIED')) {
        errorMessage = 'Permission denied. Please check your API key permissions.'
      } else if (error.message && error.message.includes('too large')) {
        errorMessage = 'Image file is too large. Please use an image smaller than 20MB.'
      } else if (error.message && error.message.includes('image files')) {
        errorMessage = 'Only image files are supported for vision analysis.'
      } else if (error.message) {
        errorMessage = error.message
      }
      
      return { text: '', error: errorMessage }
    }
  }



  private static async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => {
        const result = reader.result as string
        // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
        const base64 = result.split(',')[1]
        resolve(base64)
      }
      reader.onerror = error => reject(error)
    })
  }

  static convertChatHistoryToGemini(messages: Array<{ role: 'user' | 'assistant'; content: string }>): GeminiMessage[] {
    return messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }))
  }

  static isApiKeyConfigured(): boolean {
    const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY
    return !!(apiKey && apiKey.length > 0)
  }

  // Test API key with a simple request
  static async testApiKey(apiKey: string): Promise<{ success: boolean; message: string }> {
    try {
      const testGenAI = new GoogleGenerativeAI(apiKey)
      const model = testGenAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
      
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: 'Hello, please respond with "API key is working correctly"' }] }],
        generationConfig: {
          maxOutputTokens: 100,
          temperature: 0.1,
        },
      })
      
      const response = await result.response
      const text = response.text()
      
      if (text && text.length > 0) {
        const truncatedText = text.length > 100 ? text.slice(0, 100) + '...' : text
        return { 
          success: true, 
          message: 'API key is valid! Response: "' + truncatedText + '"'
        }
      } else {
        return { success: false, message: 'API key test failed: Empty response' }
      }
      
    } catch (error: any) {
      console.error('API key test error:', error)
      
      let message = 'API key test failed'
      
      if (error.message && error.message.includes('API_KEY')) {
        message = 'Invalid API key format or permissions'
      } else if (error.message && error.message.includes('quota')) {
        message = 'API key is valid but quota exceeded'
      } else if (error.message && error.message.includes('PERMISSION_DENIED')) {
        message = 'API key lacks required permissions'
      } else if (error.message && error.message.includes('not found')) {
        message = 'API endpoint not found - check API key and model availability'
      } else if (error.message) {
        message = 'Error: ' + error.message
      }
      
      return { success: false, message }
    }
  }
}
