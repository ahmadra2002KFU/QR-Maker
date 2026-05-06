'use client';

import React, { useState, useEffect, useRef } from 'react';
import { QrCode, Link, MessageSquare, User, Save, Copy, Check, Upload, Palette, Settings, Wifi, Mail, Phone, Music, Video, Heart, Star, ShoppingBag, MapPin, Globe, Sparkles } from 'lucide-react';

const TRANSLATIONS: Record<string, Record<string, string>> = {
  "en-US": {
    "appTitle": "QR Code Generator",
    "appDescription": "Generate QR codes for URLs, text, and contact information",
    "urlTab": "URL",
    "textTab": "Text",
    "contactTab": "Contact",
    "customizeTab": "Customize",
    "enterUrl": "Enter URL",
    "enterText": "Enter Text",
    "contactInformation": "Contact Information",
    "customizeAppearance": "Customize Appearance",
    "websiteUrl": "Website URL",
    "urlPlaceholder": "example.com or https://example.com",
    "urlHelp": "Enter a website URL. If you don't include http://, we'll add https:// automatically.",
    "textContent": "Text Content",
    "textPlaceholder": "Enter any text to generate QR code...",
    "firstName": "First Name",
    "firstNamePlaceholder": "John",
    "lastName": "Last Name",
    "lastNamePlaceholder": "Doe",
    "phoneNumber": "Phone Number",
    "phonePlaceholder": "+1 (555) 123-4567",
    "emailAddress": "Email Address",
    "emailPlaceholder": "john.doe@example.com",
    "organization": "Organization",
    "organizationPlaceholder": "Company Name",
    "website": "Website",
    "websitePlaceholder": "https://example.com",
    "clearAllFields": "Clear All Fields",
    "generatedQrCode": "Generated QR Code",
    "scanQrCode": "Scan this QR code with your device",
    "fillFormPrompt": "Fill in the form to generate your QR code",
    "download": "Save Image",
    "finalizeImage": "Finalize Image",
    "rightClickToSave": "Right-click the image below to save",
    "finalizedImageReady": "Finalized Image Ready",
    "copyData": "Copy Data",
    "copied": "Copied!",
    "qrCodeData": "QR Code Data:",
    "footerText": "Generate QR codes instantly • No data stored • Free to use",
    "qrCodeAlt": "Generated QR Code",
    "centerImage": "Center Image",
    "uploadImage": "Upload Image",
    "noImageSelected": "No image selected",
    "removeImage": "Remove",
    "imageSize": "Image Size",
    "colorScheme": "Color Scheme",
    "foregroundColor": "Foreground",
    "backgroundColor": "Background",
    "qrShape": "QR Shape",
    "imageShape": "Image Shape",
    "square": "Square",
    "rounded": "Rounded",
    "circle": "Circle",
    "imageSizeWarning": "Large images may affect QR code scanning. Keep size moderate for best results.",
    "chooseFile": "Choose File",
    "dragDropHint": "or drag and drop an image here",
    "quickColors": "Quick Colors",
    "tileColor": "Tile Color",
    "bgColor": "Background",
    "presets": "Presets",
    "classic": "Classic",
    "ocean": "Ocean",
    "forest": "Forest",
    "sunset": "Sunset",
    "midnight": "Midnight",
    "candy": "Candy",
    "transparentBg": "Transparent background",
    "transparentHint": "Background will be removed in the exported image",
    "uploadOption": "Upload",
    "iconOption": "Icons",
    "pickIconHint": "Pick an icon — it will use your tile color"
  }
};

const t = (key: string) => TRANSLATIONS['en-US'][key] || key;

const ICONS = [
  { name: 'wifi', Component: Wifi },
  { name: 'mail', Component: Mail },
  { name: 'phone', Component: Phone },
  { name: 'message', Component: MessageSquare },
  { name: 'music', Component: Music },
  { name: 'video', Component: Video },
  { name: 'heart', Component: Heart },
  { name: 'star', Component: Star },
  { name: 'shopping', Component: ShoppingBag },
  { name: 'location', Component: MapPin },
  { name: 'globe', Component: Globe },
  { name: 'user', Component: User }
];

const QRCodeGenerator = () => {
  const [activeTab, setActiveTab] = useState('url');
  const [qrData, setQrData] = useState('');
  const [copied, setCopied] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [contactInfo, setContactInfo] = useState({
    firstName: '', lastName: '', phone: '', email: '', organization: '', url: ''
  });

  const [centerImage, setCenterImage] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState(20);
  const [foregroundColor, setForegroundColor] = useState('#000000');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [qrShape, setQrShape] = useState('square');
  const [imageShape, setImageShape] = useState('square');
  const [finalizedImage, setFinalizedImage] = useState<string | null>(null);
  const [transparentBg, setTransparentBg] = useState(false);
  const [centerImageMode, setCenterImageMode] = useState<'upload' | 'icon'>('upload');
  const [selectedIconName, setSelectedIconName] = useState<string | null>(null);
  const iconRenderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedIconName || !iconRenderRef.current) return;
    const rafId = requestAnimationFrame(() => {
      const svg = iconRenderRef.current?.querySelector('svg');
      if (!svg) return;
      const cloned = svg.cloneNode(true) as SVGElement;
      cloned.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      cloned.setAttribute('width', '200');
      cloned.setAttribute('height', '200');
      const svgString = new XMLSerializer().serializeToString(cloned);
      const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
      setCenterImage(dataUrl);
    });
    return () => cancelAnimationFrame(rafId);
  }, [selectedIconName, foregroundColor]);

  const makeBackgroundTransparent = (canvas: HTMLCanvasElement, bgColor: string) => {
    const ctx = canvas.getContext('2d')!;
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const hex = bgColor.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] === r && data[i + 1] === g && data[i + 2] === b) data[i + 3] = 0;
    }
    ctx.putImageData(imageData, 0, 0);
  };

  const generateCustomQRCode = async (text: string) => {
    if (!text.trim()) {
      if (qrContainerRef.current) qrContainerRef.current.innerHTML = '';
      return;
    }
    try {
      if (!(window as any).QRious) {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js';
        script.onload = () => createCustomQR(text);
        document.head.appendChild(script);
      } else {
        createCustomQR(text);
      }
    } catch (error) {
      generateFallbackQR(text);
    }
  };

  const createCustomQR = async (text: string) => {
    if (!qrContainerRef.current) return;
    try {
      qrContainerRef.current.innerHTML = '';
      const container = document.createElement('div');
      container.className = 'relative inline-block';
      qrContainerRef.current.appendChild(container);
      const canvas = document.createElement('canvas');
      container.appendChild(canvas);
      new (window as any).QRious({
        element: canvas, value: text, size: 300,
        background: backgroundColor, foreground: foregroundColor, level: 'H'
      });
      if (transparentBg) makeBackgroundTransparent(canvas, backgroundColor);
      applyQRShapeStyles(canvas);
      if (centerImage) await addCenterImage(container);
    } catch (error) {
      generateFallbackQR(text);
    }
  };

  const applyQRShapeStyles = (canvas: HTMLCanvasElement) => {
    canvas.className = transparentBg
      ? 'w-full h-auto shadow-lg checkered-bg'
      : 'w-full h-auto bg-white shadow-lg';
    canvas.style.maxWidth = '300px';
    canvas.style.height = 'auto';
    switch (qrShape) {
      case 'rounded': canvas.style.borderRadius = '20px'; break;
      case 'circle': canvas.style.borderRadius = '50%'; break;
      default: canvas.style.borderRadius = '12px';
    }
  };

  const addCenterImage = async (container: HTMLElement) => {
    return new Promise<void>((resolve) => {
      const img = document.createElement('img');
      const imageContainer = document.createElement('div');
      const qrSize = 300;
      const imgSize = Math.min(qrSize * (imageSize / 100), qrSize * 0.3);
      imageContainer.className = 'absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-1';
      imageContainer.style.width = `${imgSize}px`;
      imageContainer.style.height = `${imgSize}px`;
      switch (imageShape) {
        case 'rounded': imageContainer.style.borderRadius = '8px'; img.style.borderRadius = '6px'; break;
        case 'circle': imageContainer.style.borderRadius = '50%'; img.style.borderRadius = '50%'; break;
        default: imageContainer.style.borderRadius = '4px'; img.style.borderRadius = '2px';
      }
      img.src = centerImage!;
      img.className = 'w-full h-full object-cover';
      img.style.width = '100%';
      img.style.height = '100%';
      img.onload = () => { imageContainer.appendChild(img); container.appendChild(imageContainer); resolve(); };
      img.onerror = () => resolve();
    });
  };

  const generateFallbackQR = (text: string) => {
    if (!qrContainerRef.current) return;
    qrContainerRef.current.innerHTML = '';
    const img = document.createElement('img');
    img.src = `https://chart.googleapis.com/chart?chs=300x300&cht=qr&chl=${encodeURIComponent(text)}&choe=UTF-8`;
    img.alt = t('qrCodeAlt');
    img.className = 'w-full h-auto rounded-xl shadow-lg bg-white p-4';
    img.style.maxWidth = '300px';
    qrContainerRef.current.appendChild(img);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => { setSelectedIconName(null); setCenterImage(e.target!.result as string); };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => event.preventDefault();
  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => { setSelectedIconName(null); setCenterImage(e.target!.result as string); };
      reader.readAsDataURL(file);
    }
  };

  const removeCenterImage = () => {
    setCenterImage(null);
    setSelectedIconName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatUrl = (url: string) => {
    if (!url.trim()) return '';
    if (!url.startsWith('http://') && !url.startsWith('https://')) return 'https://' + url;
    return url;
  };

  const generateVCard = (c: typeof contactInfo) => `BEGIN:VCARD
VERSION:3.0
FN:${c.firstName} ${c.lastName}
N:${c.lastName};${c.firstName};;;
ORG:${c.organization}
TEL:${c.phone}
EMAIL:${c.email}
URL:${c.url}
END:VCARD`;

  useEffect(() => {
    let data = '';
    switch (activeTab) {
      case 'url': data = formatUrl(urlInput); break;
      case 'text': data = textInput; break;
      case 'contact':
        if (contactInfo.firstName || contactInfo.lastName || contactInfo.phone || contactInfo.email) data = generateVCard(contactInfo);
        break;
      case 'customize':
        if (formatUrl(urlInput)) data = formatUrl(urlInput);
        else if (textInput) data = textInput;
        else if (contactInfo.firstName || contactInfo.lastName || contactInfo.phone || contactInfo.email) data = generateVCard(contactInfo);
        else data = 'https://example.com';
        break;
    }
    setQrData(data);
    generateCustomQRCode(data);
  }, [activeTab, urlInput, textInput, contactInfo, centerImage, imageSize, foregroundColor, backgroundColor, qrShape, imageShape, transparentBg]);

  const finalizeImage = () => {
    if (!qrData) return;
    const finalCanvas = document.createElement('canvas');
    const ctx = finalCanvas.getContext('2d')!;
    const size = 600;
    finalCanvas.width = size;
    finalCanvas.height = size;
    try {
      new (window as any).QRious({
        element: finalCanvas, value: qrData, size,
        background: backgroundColor, foreground: foregroundColor, level: 'H'
      });
      if (transparentBg) makeBackgroundTransparent(finalCanvas, backgroundColor);
      if (centerImage) {
        const img = new Image();
        img.onload = () => {
          const imgSize = Math.min(size * (imageSize / 100), size * 0.3);
          const x = (size - imgSize) / 2;
          const y = (size - imgSize) / 2;
          const padding = 8;
          ctx.fillStyle = '#ffffff';
          if (imageShape === 'circle') {
            ctx.beginPath();
            ctx.arc(size/2, size/2, (imgSize + padding) / 2, 0, 2 * Math.PI);
            ctx.fill();
          } else {
            const radius = imageShape === 'rounded' ? 16 : 0;
            ctx.beginPath();
            (ctx as any).roundRect(x - padding/2, y - padding/2, imgSize + padding, imgSize + padding, radius);
            ctx.fill();
          }
          ctx.save();
          if (imageShape === 'circle') {
            ctx.beginPath();
            ctx.arc(size/2, size/2, imgSize / 2, 0, 2 * Math.PI);
            ctx.clip();
          } else if (imageShape === 'rounded') {
            ctx.beginPath();
            (ctx as any).roundRect(x, y, imgSize, imgSize, 12);
            ctx.clip();
          }
          ctx.drawImage(img, x, y, imgSize, imgSize);
          ctx.restore();
          setFinalizedImage(finalCanvas.toDataURL('image/png', 1.0));
        };
        img.onerror = () => setFinalizedImage(finalCanvas.toDataURL('image/png', 1.0));
        img.src = centerImage;
      } else {
        setFinalizedImage(finalCanvas.toDataURL('image/png', 1.0));
      }
    } catch (error) {
      setFinalizedImage(`https://chart.googleapis.com/chart?chs=600x600&cht=qr&chl=${encodeURIComponent(qrData)}&choe=UTF-8`);
    }
  };

  const copyToClipboard = async () => {
    if (qrData) {
      try {
        await navigator.clipboard.writeText(qrData);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    }
  };

  const resetForm = () => {
    setUrlInput(''); setTextInput('');
    setContactInfo({ firstName: '', lastName: '', phone: '', email: '', organization: '', url: '' });
    setCenterImage(null); setSelectedIconName(null); setCenterImageMode('upload');
    setImageSize(20); setForegroundColor('#000000'); setBackgroundColor('#ffffff');
    setQrShape('square'); setImageShape('square'); setTransparentBg(false);
    setQrData(''); setFinalizedImage(null);
    if (qrContainerRef.current) qrContainerRef.current.innerHTML = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const tabs = [
    { id: 'url', label: t('urlTab'), icon: Link },
    { id: 'text', label: t('textTab'), icon: MessageSquare },
    { id: 'contact', label: t('contactTab'), icon: User },
    { id: 'customize', label: t('customizeTab'), icon: Settings }
  ];

  const ActiveIcon = selectedIconName ? ICONS.find(i => i.name === selectedIconName)?.Component : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-4">
      <div ref={iconRenderRef} style={{ position: 'absolute', left: '-9999px', top: '-9999px', visibility: 'hidden', pointerEvents: 'none' }} aria-hidden="true">
        {ActiveIcon && <ActiveIcon size={200} strokeWidth={2.5} color={foregroundColor} fill="none" />}
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl mb-4">
            <QrCode className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">{t('appTitle')}</h1>
          <p className="text-gray-600 text-lg">{t('appDescription')}</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 text-sm font-medium transition-all duration-200 ${
                      activeTab === tab.id ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}>
                    <IconComponent className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-8">
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                  {activeTab === 'url' && t('enterUrl')}
                  {activeTab === 'text' && t('enterText')}
                  {activeTab === 'contact' && t('contactInformation')}
                  {activeTab === 'customize' && t('customizeAppearance')}
                </h2>

                {activeTab === 'url' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('websiteUrl')}</label>
                    <input type="url" value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder={t('urlPlaceholder')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                    <p className="text-xs text-gray-500 mt-1">{t('urlHelp')}</p>
                  </div>
                )}

                {activeTab === 'text' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">{t('textContent')}</label>
                    <textarea value={textInput} onChange={(e) => setTextInput(e.target.value)} placeholder={t('textPlaceholder')} rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 resize-none" />
                  </div>
                )}

                {activeTab === 'contact' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('firstName')}</label>
                        <input type="text" value={contactInfo.firstName} onChange={(e) => setContactInfo({...contactInfo, firstName: e.target.value})} placeholder={t('firstNamePlaceholder')}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('lastName')}</label>
                        <input type="text" value={contactInfo.lastName} onChange={(e) => setContactInfo({...contactInfo, lastName: e.target.value})} placeholder={t('lastNamePlaceholder')}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('phoneNumber')}</label>
                      <input type="tel" value={contactInfo.phone} onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})} placeholder={t('phonePlaceholder')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('emailAddress')}</label>
                      <input type="email" value={contactInfo.email} onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})} placeholder={t('emailPlaceholder')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('organization')}</label>
                      <input type="text" value={contactInfo.organization} onChange={(e) => setContactInfo({...contactInfo, organization: e.target.value})} placeholder={t('organizationPlaceholder')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('website')}</label>
                      <input type="url" value={contactInfo.url} onChange={(e) => setContactInfo({...contactInfo, url: e.target.value})} placeholder={t('websitePlaceholder')}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" />
                    </div>
                  </div>
                )}

                {activeTab === 'customize' && (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('centerImage')}</label>
                      <div className="grid grid-cols-2 gap-2 mb-3 p-1 bg-gray-100 rounded-xl">
                        <button onClick={() => setCenterImageMode('upload')}
                          className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                            centerImageMode === 'upload' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                          }`}>
                          <Upload className="w-4 h-4" />{t('uploadOption')}
                        </button>
                        <button onClick={() => setCenterImageMode('icon')}
                          className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                            centerImageMode === 'icon' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'
                          }`}>
                          <Sparkles className="w-4 h-4" />{t('iconOption')}
                        </button>
                      </div>

                      {centerImageMode === 'upload' ? (
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-purple-400 transition-colors duration-200" onDragOver={handleDragOver} onDrop={handleDrop}>
                          {centerImage && !selectedIconName ? (
                            <div className="space-y-4">
                              <img src={centerImage} alt="Center" className="w-20 h-20 object-cover mx-auto rounded-lg" />
                              <div className="space-y-2">
                                <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors duration-200">{t('uploadImage')}</button>
                                <button onClick={removeCenterImage} className="block mx-auto px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200">{t('removeImage')}</button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                              <div>
                                <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200">{t('chooseFile')}</button>
                                <p className="text-sm text-gray-500 mt-2">{t('dragDropHint')}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="border border-gray-200 rounded-xl p-4">
                          <p className="text-xs text-gray-500 mb-3">{t('pickIconHint')}</p>
                          <div className="grid grid-cols-4 gap-2">
                            {ICONS.map((icon) => {
                              const Icon = icon.Component;
                              const isSelected = selectedIconName === icon.name;
                              return (
                                <button key={icon.name} onClick={() => setSelectedIconName(icon.name)} title={icon.name}
                                  className={`aspect-square flex items-center justify-center rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                                    isSelected ? 'border-purple-500 bg-purple-50 ring-2 ring-purple-200' : 'border-gray-200 hover:border-gray-300 bg-white'
                                  }`}
                                  style={isSelected ? { color: foregroundColor } : { color: '#4b5563' }}>
                                  <Icon className="w-6 h-6" strokeWidth={2.25} />
                                </button>
                              );
                            })}
                          </div>
                          {selectedIconName && (
                            <button onClick={removeCenterImage} className="mt-3 w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 text-sm">{t('removeImage')}</button>
                          )}
                        </div>
                      )}

                      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </div>

                    {centerImage && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('imageSize')}: {imageSize}%</label>
                        <input type="range" min="10" max="30" value={imageSize} onChange={(e) => setImageSize(parseInt(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider" />
                        <p className="text-xs text-amber-600 mt-1">{t('imageSizeWarning')}</p>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3"><Palette className="w-4 h-4 inline mr-2" />{t('colorScheme')}</label>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">{t('foregroundColor')}</label>
                          <div className="flex gap-2">
                            <input type="color" value={foregroundColor} onChange={(e) => setForegroundColor(e.target.value)} className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer" />
                            <input type="text" value={foregroundColor} onChange={(e) => setForegroundColor(e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">{t('backgroundColor')}</label>
                          <div className="flex gap-2">
                            <input type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} disabled={transparentBg} className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed" />
                            <input type="text" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} disabled={transparentBg} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-50" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('qrShape')}</label>
                        <select value={qrShape} onChange={(e) => setQrShape(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                          <option value="square">{t('square')}</option>
                          <option value="rounded">{t('rounded')}</option>
                          <option value="circle">{t('circle')}</option>
                        </select>
                      </div>
                      {centerImage && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">{t('imageShape')}</label>
                          <select value={imageShape} onChange={(e) => setImageShape(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent">
                            <option value="square">{t('square')}</option>
                            <option value="rounded">{t('rounded')}</option>
                            <option value="circle">{t('circle')}</option>
                          </select>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <button onClick={resetForm} className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium">{t('clearAllFields')}</button>
              </div>

              <div className="flex flex-col items-center space-y-6">
                <h2 className="text-2xl font-semibold text-gray-800">{t('generatedQrCode')}</h2>

                <div className="bg-gray-50 rounded-2xl p-8 w-full max-w-sm">
                  {qrData ? (
                    <div className="text-center">
                      <div ref={qrContainerRef} className="flex justify-center" />
                      <p className="text-sm text-gray-600 mt-4">{t('scanQrCode')}</p>
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">{t('fillFormPrompt')}</p>
                    </div>
                  )}
                </div>

                {qrData && (
                  <div className="w-full max-w-sm bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                      <Palette className="w-4 h-4 text-purple-600" />
                      <h3 className="text-sm font-semibold text-gray-800">{t('quickColors')}</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <label className="block text-xs text-gray-600 mb-1.5">{t('tileColor')}</label>
                        <div className="flex gap-2 items-center">
                          <input type="color" value={foregroundColor} onChange={(e) => setForegroundColor(e.target.value)} className="w-10 h-10 border-2 border-gray-200 rounded-lg cursor-pointer appearance-none bg-transparent" style={{ padding: 0 }} />
                          <input type="text" value={foregroundColor} onChange={(e) => setForegroundColor(e.target.value)} className="flex-1 px-2 py-2 border border-gray-200 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-600 mb-1.5">{t('bgColor')}</label>
                        <div className="flex gap-2 items-center">
                          <input type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} disabled={transparentBg} className="w-10 h-10 border-2 border-gray-200 rounded-lg cursor-pointer appearance-none bg-transparent disabled:opacity-40 disabled:cursor-not-allowed" style={{ padding: 0 }} />
                          <input type="text" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} disabled={transparentBg} className="flex-1 px-2 py-2 border border-gray-200 rounded-lg text-xs font-mono uppercase focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-40 disabled:cursor-not-allowed disabled:bg-gray-50" />
                        </div>
                      </div>
                    </div>

                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <label className="flex items-center justify-between cursor-pointer">
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 rounded checkered-bg-mini border border-gray-300 flex-shrink-0" />
                          <div>
                            <div className="text-sm font-medium text-gray-800">{t('transparentBg')}</div>
                            {transparentBg && <div className="text-[10px] text-gray-500 mt-0.5">{t('transparentHint')}</div>}
                          </div>
                        </div>
                        <div className="relative flex-shrink-0">
                          <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-purple-600 transition-colors duration-200" />
                          <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${transparentBg ? 'translate-x-5' : ''}`} />
                        </div>
                      </label>
                    </div>

                    <div>
                      <label className="block text-xs text-gray-600 mb-2">{t('presets')}</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { name: t('classic'), fg: '#000000', bg: '#ffffff' },
                          { name: t('ocean'), fg: '#0c4a6e', bg: '#e0f2fe' },
                          { name: t('forest'), fg: '#14532d', bg: '#dcfce7' },
                          { name: t('sunset'), fg: '#7c2d12', bg: '#fed7aa' },
                          { name: t('midnight'), fg: '#ffffff', bg: '#1e1b4b' },
                          { name: t('candy'), fg: '#831843', bg: '#fce7f3' }
                        ].map((preset) => (
                          <button key={preset.name}
                            onClick={() => { setForegroundColor(preset.fg); setBackgroundColor(preset.bg); setTransparentBg(false); }}
                            className={`group relative p-2 rounded-lg border-2 transition-all duration-200 hover:scale-105 ${
                              !transparentBg && foregroundColor.toLowerCase() === preset.fg.toLowerCase() && backgroundColor.toLowerCase() === preset.bg.toLowerCase()
                                ? 'border-purple-500 ring-2 ring-purple-200' : 'border-gray-200 hover:border-gray-300'
                            }`}
                            title={preset.name}>
                            <div className="flex items-center justify-center gap-1 mb-1">
                              <div className="w-4 h-4 rounded-sm border border-gray-300" style={{ backgroundColor: preset.fg }} />
                              <div className="w-4 h-4 rounded-sm border border-gray-300" style={{ backgroundColor: preset.bg }} />
                            </div>
                            <div className="text-[10px] text-gray-700 font-medium text-center">{preset.name}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {qrData && (
                  <div className="flex gap-4 w-full max-w-sm">
                    <button onClick={finalizeImage} className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl hover:from-purple-700 hover:to-blue-700 transition-all duration-200 font-medium shadow-lg">
                      <Save className="w-4 h-4" />{t('finalizeImage')}
                    </button>
                    <button onClick={copyToClipboard} className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-200 font-medium">
                      {copied ? (<><Check className="w-4 h-4 text-green-600" />{t('copied')}</>) : (<><Copy className="w-4 h-4" />{t('copyData')}</>)}
                    </button>
                  </div>
                )}

                {finalizedImage && (
                  <div className="w-full max-w-sm space-y-4">
                    <h3 className="text-lg font-semibold text-center text-gray-800">{t('finalizedImageReady')}</h3>
                    <div className={`rounded-xl p-4 shadow-lg ${transparentBg ? 'checkered-bg' : 'bg-white'}`}>
                      <img src={finalizedImage} alt="Finalized QR Code" className="w-full h-auto rounded-lg block mx-auto" style={{ maxWidth: '300px', height: 'auto' }} />
                    </div>
                    <p className="text-sm text-gray-600 text-center">{t('rightClickToSave')}</p>
                  </div>
                )}

                {qrData && (
                  <div className="w-full max-w-sm">
                    <h3 className="text-sm font-medium text-gray-700 mb-2">{t('qrCodeData')}</h3>
                    <div className="bg-gray-100 rounded-lg p-3 text-xs text-gray-600 max-h-32 overflow-y-auto">
                      <pre className="whitespace-pre-wrap break-words">{qrData}</pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 text-gray-500 text-sm">
          <p>{t('footerText')}</p>
        </div>
      </div>

      <style jsx global>{`
        .slider::-webkit-slider-thumb {
          appearance: none; height: 20px; width: 20px; border-radius: 50%;
          background: #8b5cf6; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .slider::-moz-range-thumb {
          height: 20px; width: 20px; border-radius: 50%;
          background: #8b5cf6; cursor: pointer; border: none; box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        .checkered-bg {
          background-image:
            linear-gradient(45deg, #d4d4d8 25%, transparent 25%),
            linear-gradient(-45deg, #d4d4d8 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #d4d4d8 75%),
            linear-gradient(-45deg, transparent 75%, #d4d4d8 75%);
          background-size: 16px 16px;
          background-position: 0 0, 0 8px, 8px -8px, -8px 0px;
          background-color: #ffffff;
        }
        .checkered-bg-mini {
          background-image:
            linear-gradient(45deg, #d4d4d8 25%, transparent 25%),
            linear-gradient(-45deg, #d4d4d8 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #d4d4d8 75%),
            linear-gradient(-45deg, transparent 75%, #d4d4d8 75%);
          background-size: 6px 6px;
          background-position: 0 0, 0 3px, 3px -3px, -3px 0px;
          background-color: #ffffff;
        }
      `}</style>
    </div>
  );
};

export default QRCodeGenerator;
