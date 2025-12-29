'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Upload, FileVideo, AlertCircle, CheckCircle2, Search } from 'lucide-react'
import { toast } from 'sonner'

const ALL_LANGUAGES = [
  { code: 'EN', name: 'English' },
  { code: 'ES', name: 'Spanish' },
  { code: 'FR', name: 'French' },
  { code: 'DE', name: 'German' },
  { code: 'IT', name: 'Italian' },
  { code: 'PT', name: 'Portuguese' },
  { code: 'ZH', name: 'Chinese' },
  { code: 'JA', name: 'Japanese' },
  { code: 'KO', name: 'Korean' },
  { code: 'RU', name: 'Russian' },
  { code: 'AR', name: 'Arabic' },
  { code: 'HI', name: 'Hindi' },
  { code: 'BN', name: 'Bengali' },
  { code: 'PA', name: 'Punjabi' },
  { code: 'TE', name: 'Telugu' },
  { code: 'MR', name: 'Marathi' },
  { code: 'TA', name: 'Tamil' },
  { code: 'UR', name: 'Urdu' },
  { code: 'GU', name: 'Gujarati' },
  { code: 'KN', name: 'Kannada' },
  { code: 'ML', name: 'Malayalam' },
  { code: 'OR', name: 'Odia' },
  { code: 'TR', name: 'Turkish' },
  { code: 'VI', name: 'Vietnamese' },
  { code: 'TH', name: 'Thai' },
  { code: 'FA', name: 'Persian' },
  { code: 'HE', name: 'Hebrew' },
  { code: 'PL', name: 'Polish' },
  { code: 'NL', name: 'Dutch' },
  { code: 'SV', name: 'Swedish' },
  { code: 'DA', name: 'Danish' },
  { code: 'NO', name: 'Norwegian' },
  { code: 'FI', name: 'Finnish' },
  { code: 'CS', name: 'Czech' },
  { code: 'HU', name: 'Hungarian' },
  { code: 'RO', name: 'Romanian' },
  { code: 'SK', name: 'Slovak' },
  { code: 'BG', name: 'Bulgarian' },
  { code: 'UK', name: 'Ukrainian' },
  { code: 'HR', name: 'Croatian' },
  { code: 'SR', name: 'Serbian' },
  { code: 'SL', name: 'Slovenian' },
  { code: 'LT', name: 'Lithuanian' },
  { code: 'LV', name: 'Latvian' },
  { code: 'ET', name: 'Estonian' },
  { code: 'SQ', name: 'Albanian' },
  { code: 'MK', name: 'Macedonian' },
  { code: 'BS', name: 'Bosnian' },
  { code: 'IS', name: 'Icelandic' },
  { code: 'GA', name: 'Irish' },
  { code: 'MT', name: 'Maltese' },
  { code: 'CY', name: 'Welsh' },
  { code: 'EU', name: 'Basque' },
  { code: 'CA', name: 'Catalan' },
  { code: 'GL', name: 'Galician' },
  { code: 'AF', name: 'Afrikaans' },
  { code: 'SW', name: 'Swahili' },
  { code: 'ZU', name: 'Zulu' },
  { code: 'XH', name: 'Xhosa' },
  { code: 'YO', name: 'Yoruba' },
  { code: 'IG', name: 'Igbo' },
  { code: 'HA', name: 'Hausa' },
  { code: 'AM', name: 'Amharic' },
  { code: 'SO', name: 'Somali' },
  { code: 'RW', name: 'Kinyarwanda' },
  { code: 'LU', name: 'Luba-Katanga' },
  { code: 'LG', name: 'Ganda' },
  { code: 'NY', name: 'Chichewa' },
  { code: 'MG', name: 'Malagasy' },
  { code: 'ST', name: 'Southern Sotho' },
  { code: 'TN', name: 'Tswana' },
  { code: 'TS', name: 'Tsonga' },
  { code: 'SS', name: 'Swati' },
  { code: 'VE', name: 'Venda' },
  { code: 'NR', name: 'Southern Ndebele' },
  { code: 'ID', name: 'Indonesian' },
  { code: 'MS', name: 'Malay' },
  { code: 'FIL', name: 'Filipino' },
  { code: 'MY', name: 'Burmese' },
  { code: 'KM', name: 'Khmer' },
  { code: 'LO', name: 'Lao' },
  { code: 'SI', name: 'Sinhala' },
  { code: 'NE', name: 'Nepali' },
  { code: 'DV', name: 'Dhivehi' },
  { code: 'DZ', name: 'Dzongkha' },
  { code: 'KA', name: 'Georgian' },
  { code: 'HY', name: 'Armenian' },
  { code: 'AZ', name: 'Azerbaijani' },
  { code: 'KK', name: 'Kazakh' },
  { code: 'UZ', name: 'Uzbek' },
  { code: 'TG', name: 'Tajik' },
  { code: 'KY', name: 'Kyrgyz' },
  { code: 'TK', name: 'Turkmen' },
  { code: 'MN', name: 'Mongolian' },
  { code: 'PS', name: 'Pashto' },
  { code: 'KU', name: 'Kurdish' },
  { code: 'SD', name: 'Sindhi' },
  { code: 'BH', name: 'Bihari' },
  { code: 'AS', name: 'Assamese' },
  { code: 'MAI', name: 'Maithili' },
  { code: 'SAT', name: 'Santali' },
  { code: 'KOK', name: 'Konkani' },
  { code: 'DOG', name: 'Dogri' },
  { code: 'MNI', name: 'Manipuri' },
  { code: 'BRX', name: 'Bodo' },
  { code: 'KHA', name: 'Khasi' },
  { code: 'SIK', name: 'Sikkimese' },
  { code: 'TIB', name: 'Tibetan' },
  { code: 'CEB', name: 'Cebuano' },
  { code: 'ILO', name: 'Ilocano' },
  { code: 'HIL', name: 'Hiligaynon' },
  { code: 'WAR', name: 'Waray' },
  { code: 'PAM', name: 'Kapampangan' },
  { code: 'BIK', name: 'Bikol' },
  { code: 'CHV', name: 'Chuvash' },
  { code: 'CRH', name: 'Crimean Tatar' },
  { code: 'KAZ', name: 'Karakalpak' },
  { code: 'TAT', name: 'Tatar' },
  { code: 'UDM', name: 'Udmurt' },
  { code: 'KOM', name: 'Komi' },
  { code: 'MYV', name: 'Erzya' },
  { code: 'MDF', name: 'Moksha' },
  { code: 'CHM', name: 'Mari' },
  { code: 'AVA', name: 'Avar' },
  { code: 'CHE', name: 'Chechen' },
  { code: 'INH', name: 'Ingush' },
  { code: 'LAK', name: 'Lak' },
  { code: 'DAR', name: 'Dargwa' },
  { code: 'TAB', name: 'Tabasaran' },
  { code: 'LEZ', name: 'Lezgin' },
  { code: 'RUT', name: 'Rutul' },
  { code: 'AGX', name: 'Aghul' },
  { code: 'TKR', name: 'Tsakhur' },
  { code: 'BUA', name: 'Buriat' },
  { code: 'TYV', name: 'Tuvan' },
  { code: 'ALT', name: 'Altai' },
  { code: 'KRC', name: 'Karachay-Balkar' },
  { code: 'KUM', name: 'Kumyk' },
  { code: 'NOG', name: 'Nogai' },
  { code: 'SJH', name: 'Shor' },
  { code: 'CHP', name: 'Chipewyan' },
  { code: 'CRJ', name: 'Southern East Cree' },
  { code: 'CRL', name: 'Northern East Cree' },
  { code: 'ATJ', name: 'Atikamekw' },
]

export function VideoUpload() {
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'processing' | 'completed' | 'error'>('idle')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [videoId, setVideoId] = useState<string | null>(null)
  const [targetLanguage, setTargetLanguage] = useState('')
  const [useVoiceCloning, setUseVoiceCloning] = useState(false)
  const [estimatedCredits, setEstimatedCredits] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [showLanguageSearch, setShowLanguageSearch] = useState(false)

  const filteredLanguages = ALL_LANGUAGES.filter(lang =>
    lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.code.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setUploadStatus('uploading')
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append('video', file)
      formData.append('projectType', 'translation')
      formData.append('targetLanguage', targetLanguage || 'EN')
      formData.append('useVoiceCloning', useVoiceCloning.toString())

      const response = await fetch('/api/videos/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Upload failed')
      }

      const result = await response.json()
      setVideoId(result.videoId)
      setEstimatedCredits(result.estimatedMinutes)
      setUploadStatus('processing')
      
      toast.success('Video uploaded successfully! Processing started.')
      
      pollVideoStatus(result.videoId)

    } catch (error) {
      console.error('Upload error:', error)
      setUploadStatus('error')
      toast.error(error instanceof Error ? error.message : 'Upload failed')
    }
  }, [targetLanguage, useVoiceCloning])

  const pollVideoStatus = async (videoId: string) => {
    const poll = async () => {
      try {
        const response = await fetch(`/api/videos/status/${videoId}`)
        const data = await response.json()

        setUploadProgress(data.progress || 0)

        if (data.status === 'completed') {
          setUploadStatus('completed')
          toast.success('Video processing completed!')
          return
        }

        if (data.status === 'failed') {
          setUploadStatus('error')
          toast.error(`Processing failed: ${data.error}`)
          return
        }

        if (data.status === 'processing' || data.status === 'queued') {
          setTimeout(poll, 3000)
        }

      } catch (error) {
        console.error('Status poll error:', error)
        setTimeout(poll, 5000)
      }
    }

    poll()
  }

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm'],
    },
    maxFiles: 1,
    maxSize: 100 * 1024 * 1024,
    disabled: uploadStatus !== 'idle',
    noClick: true,
    noKeyboard: true,
    onDragOver: (event) => {
      event.preventDefault()
      event.stopPropagation()
    },
    onDrop: (event) => {
      event.preventDefault()
      event.stopPropagation()
    }
  })

  const handleClick = () => {
    if (uploadStatus === 'idle') {
      open()
    }
  }

  const resetUpload = () => {
    setUploadStatus('idle')
    setUploadProgress(0)
    setVideoId(null)
    setEstimatedCredits(0)
  }

  const selectedLanguage = ALL_LANGUAGES.find(lang => lang.code === targetLanguage)

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileVideo className="h-5 w-5" />
          Video Translation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Language Selection with Search */}
        <div className="space-y-2">
          <Label htmlFor="language-select">Target Language</Label>
          <div className="relative">
            <Select
              value={targetLanguage}
              onValueChange={setTargetLanguage}
              disabled={uploadStatus !== 'idle'}
              open={showLanguageSearch}
              onOpenChange={setShowLanguageSearch}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select target language...">
                  {selectedLanguage ? `${selectedLanguage.name} (${selectedLanguage.code})` : 'Select target language...'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {/* Search Input */}
                <div className="sticky top-0 bg-background p-2 border-b">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search languages..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8"
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
                
                {/* Language List */}
                <div className="max-h-[250px] overflow-y-auto">
                  {filteredLanguages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name} ({lang.code})
                    </SelectItem>
                  ))}
                </div>
              </SelectContent>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground">
            Supports 140+ languages
          </p>
        </div>

        {/* Voice Cloning Option */}
        <div className="flex items-center space-x-2">
          <Switch
            id="voice-cloning"
            checked={useVoiceCloning}
            onCheckedChange={setUseVoiceCloning}
            disabled={uploadStatus !== 'idle'}
          />
          <Label htmlFor="voice-cloning">
            Use voice cloning (preserves original speaker's voice)
          </Label>
        </div>

        {/* Upload Area */}
        {uploadStatus === 'idle' && (
          <div
            {...getRootProps()}
            onClick={handleClick}
            onDragOver={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            onDrop={(e) => {
              e.preventDefault()
              e.stopPropagation()
            }}
            className={`
              border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
              ${isDragActive ? 'border-primary bg-primary/5' : 'border-muted-foreground/25'}
              hover:border-primary hover:bg-primary/5
              relative
            `}
          >
            <input {...getInputProps()} />
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? 'Drop your video here' : 'Drag & drop your video here'}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Or click to browse files
            </p>
            <p className="text-xs text-muted-foreground">
              Supports MP4, MOV, AVI, MKV, WebM (max 100MB)
            </p>
          </div>
        )}

        {/* Processing Status */}
        {(uploadStatus === 'uploading' || uploadStatus === 'processing') && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary border-t-transparent" />
              <span className="text-sm font-medium">
                {uploadStatus === 'uploading' ? 'Uploading video...' : 'Processing video...'}
              </span>
            </div>
            <Progress value={uploadProgress} className="w-full" />
            <p className="text-xs text-muted-foreground">
              {uploadStatus === 'processing' && estimatedCredits > 0 && (
                `This will use approximately ${estimatedCredits} credits`
              )}
            </p>
          </div>
        )}

        {/* Completed Status */}
        {uploadStatus === 'completed' && videoId && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="h-4 w-4" />
              <span className="text-sm font-medium">Video processed successfully!</span>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => window.open(`/studio/${videoId}`, '_blank')}
                className="flex-1"
              >
                View Result
              </Button>
              <Button variant="outline" onClick={resetUpload}>
                Upload Another
              </Button>
            </div>
          </div>
        )}

        {/* Error Status */}
        {uploadStatus === 'error' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Processing failed</span>
            </div>
            <Button variant="outline" onClick={resetUpload}>
              Try Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}