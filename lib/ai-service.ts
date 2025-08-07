import { GeminiService } from './gemini-service'

import { AIModel, Message } from '@/app/page'

export class AIService {
  static async generateResponse(
    prompt: string,
    model: AIModel,
    chatHistory: Message[] = [],
    file?: File
  ): Promise<{ content: string; error?: string }> {
    
    // Check if Gemini API is configured
    if (!GeminiService.isApiKeyConfigured()) {
      console.log('Gemini API key not configured, using fallback response')
      return this.getFallbackResponse(prompt, model, file)
    }

    try {
      // Determine if we should use vision model for image analysis
      const shouldUseVision = file && file.type.startsWith('image/')
      const modelType = shouldUseVision ? 'gemini-vision' : model
      
      console.log('Using model type:', modelType, {
        hasImage: !!file,
        imageType: file?.type,
        promptLength: prompt.length,
        model: model
      })
      
      // Convert chat history to Gemini format (last 10 messages for context)
      // Note: For image analysis, we don't use chat history to avoid context confusion
      const recentHistory = shouldUseVision ? [] : chatHistory.slice(-10).map(msg => ({
        role: msg.role,
        content: msg.content
      }))
      
      const geminiHistory = GeminiService.convertChatHistoryToGemini(recentHistory)
      
      // Generate response with Gemini
      const result = await GeminiService.generateText(
        prompt,
        modelType,
        geminiHistory,
        file
      )
      
      if (result.error) {
        console.log('Gemini API error, using fallback:', result.error)
        return this.getFallbackResponse(prompt, model, file, result.error)
      }
      
      return { content: result.text }
      
    } catch (error: any) {
      console.error('AI Service error:', error)
      return this.getFallbackResponse(prompt, model, file, error.message)
    }
  }



  private static getFallbackResponse(
    prompt: string, 
    model: AIModel, 
    file?: File, 
    apiError?: string
  ): { content: string; error?: string } {
    
    let response = ''
    
    if (file && file.type.startsWith('image/')) {
      response = 'I can see you have shared an image (' + file.name + '). '
      
      if (apiError) {
        response += 'Unfortunately, I am currently unable to analyze images due to an API issue: ' + apiError + '. '
      }
      
      response += 'Once the Gemini API is properly configured, I will be able to analyze and describe images, identify objects, read text, answer questions about visual content, and provide detailed analysis of what I see in the image.'
      
      if (prompt.trim()) {
        response += '\n\nYour question about the image: "' + prompt + '"'
        response += '\n\nI would analyze the image and provide a detailed response to your specific question once the API is working.'
      }
      
    } else if (file && !file.type.startsWith('image/')) {
      response = 'I can see you have uploaded a file (' + file.name + '), but I can only analyze images at the moment. '
      
      if (apiError) {
        response += 'Additionally, there is an API issue: ' + apiError + '. '
      }
      
      response += 'Please upload an image file (JPG, PNG, GIF, WebP) for visual analysis.'
      
    } else if (prompt.toLowerCase().includes('generate image') || prompt.toLowerCase().includes('create image')) {
      response = 'I understand you want to generate an image with the prompt: "' + prompt + '". '
      
      response += 'Unfortunately, image generation is not available in this version. I can help you with text analysis, writing, and other tasks instead.'
      
      if (apiError) {
        response += 'Note: There was an issue with the text AI: ' + apiError + '. '
      }
      
    } else {
      // General text response
      const responses = [
        'I understand you are asking about: "' + prompt + '". As Gemini 1.5 Flash, I am designed to help with various tasks including answering questions, creative writing, analysis, and problem-solving.',
        
        'That is an interesting question about "' + prompt + '". I would be happy to help you explore this topic further once the Gemini API is properly configured.',
        
        'I see you are interested in "' + prompt + '". With the full Gemini 1.5 Flash capabilities, I can provide detailed explanations, creative content, code assistance, and much more.',
        
        'Thank you for your question about "' + prompt + '". I am ready to provide comprehensive assistance once connected to the Gemini API.'
      ]
      
      response = responses[Math.floor(Math.random() * responses.length)]
      
      if (apiError) {
        response += '\n\nNote: There is currently an API issue (' + apiError + '). Please check your Gemini API configuration.'
      } else {
        response += '\n\nTo enable full AI capabilities, please add your NEXT_PUBLIC_GEMINI_API_KEY to the environment variables.'
      }
    }
    
    return { 
      content: response,
      error: apiError || 'Gemini API not configured'
    }
  }
}
