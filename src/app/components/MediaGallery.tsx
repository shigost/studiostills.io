import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { X, ZoomIn, Download, ArrowLeft, ArrowRight } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { SiteNavigation, SiteNavigationProps } from "./SiteNavigation";
import studioStillsGeometric from 'figma:asset/554477cdf0d775a00a79fad4727ef797fb8da7b4.png';
import studioStillsLandscape from 'figma:asset/bf0be7eb07ea6209de272804b23f023c6fbfd5c3.png';
import studioStillsCorporate from 'figma:asset/2501305d67503fd1de4f3011ce4c0775a59b59ba.png';
import studioStillsCosmic from 'figma:asset/2fd6b63cba019df75e8d6fb826ad18c83e6d2a2e.png';
import studioStillsDigital from 'figma:asset/cee98c5c24b62a088464d8a2d6aeb98f914045de.png';
import studioStillsLogoFilled from 'figma:asset/5b0adb83b22ca650a441e56c83adfdef772241b3.png';
import studioStillsLogoOutline from 'figma:asset/1115ff5b503263bdfcc165b0035b308d9e118901.png';
import studioStillsLogoWhite from 'figma:asset/a0906b94a2f7639347c37a285a4ae8df153b95ef.png';
import systemsAutomatedSheet from 'figma:asset/94ac608c7f9e703ba991021b22619cbfb923c401.png';
import systemsAutomatedCard from 'figma:asset/eb2b8ded735f891debddb527a316c8e4b68bf7f7.png';
import systemsAutomatedInHand from 'figma:asset/faffa030ee2ccdea3d70efa94d0276ca6ee0ff83.png';
import systemsAutomatedBusinessCards from 'figma:asset/e7e7aee0989957fad6d1fcad8586322102723429.png';
import systemsAutomatedBrochure from 'figma:asset/9f501c171b14da9366598d3194e935ec4c2dec39.png';
import systemsAutomatedNotepad from 'figma:asset/047b62d4205fd1c5ef07bca8889ebf24892855f8.png';
import systemsAutomatedNFCCards from 'figma:asset/dd25ed22f5b9d194bb4a233e8c41232e6dc19986.png';
import systemsAutomatedLogo from 'figma:asset/438619b2965f63e3f247dbc2ea1bb95f43476653.png';
import quartelBrandGrid from 'figma:asset/4c2ce59a4110bc71bb8c7cef5bf3f4c2fd1709b8.png';
import quartelFinancialViz from 'figma:asset/bb0e7e803e22d1e9eb14de437e1034219c420088.png';
import quartelNetworkIcon from 'figma:asset/42e338977e1bc43ba3513176e9286d27fdde3237.png';
import quartelSoftwareDev from 'figma:asset/5f852b4ecd97b66eb818359060e7053b15fdebec.png';
import quartelTaxConsulting from 'figma:asset/99bb67503750074dc6edc5117318bfa4cf5f916c.png';
import quartelContactQuote from 'figma:asset/ed5e4abda5893c4c5f9a1f6afeaba1b49c019d53.png';
import quartelHeader from 'figma:asset/ae1aebb702aa8e87a18bc771441e465712cca239.png';
import quartelLogo from 'figma:asset/894f77ed5312531fde5ab8c7e7d8b84bf1c859c3.png';
import quartelBusinessCard from 'figma:asset/02f89d9e3c21b293e85467f3e0436d3f484a6823.png';
import quartelBrandGuide from 'figma:asset/b5dcf9216e27be26c63f3c63a95215878a096ad2.png';
import vallenProjectGretzky from 'figma:asset/e71ff91cd2841287005b6c0ce1391323a23e2aea.png';
import wecProtectBusiness from 'figma:asset/5967bc9fee50f68655e91b880b8c9ab1125543da.png';
import wecDeliveringEfficiency from 'figma:asset/487cbb4d3b74210e6d2f1d3213f356cfc957fed5.png';

interface MediaGalleryProps extends SiteNavigationProps {
  onClose: () => void;
}

const mediaItems = [
  // Studio Stills Brand Items
  { src: studioStillsGeometric, alt: "Studio Stills Geometric Pattern", category: "Brand", type: "image" },
  { src: studioStillsLandscape, alt: "Studio Stills Landscape Design", category: "Brand", type: "image" },
  { src: studioStillsCorporate, alt: "Studio Stills Corporate Design", category: "Brand", type: "image" },
  { src: studioStillsCosmic, alt: "Studio Stills Cosmic Theme", category: "Brand", type: "image" },
  { src: studioStillsDigital, alt: "Studio Stills Digital Assets", category: "Brand", type: "image" },
  
  // Logos
  { src: studioStillsLogoFilled, alt: "Studio Stills Logo - Filled", category: "Logos", type: "image" },
  { src: studioStillsLogoOutline, alt: "Studio Stills Logo - Outline", category: "Logos", type: "image" },
  { src: studioStillsLogoWhite, alt: "Studio Stills Logo - White", category: "Logos", type: "image" },
  
  // Systems Automated - B2B Industrial Automation
  { src: systemsAutomatedSheet, alt: "Systems Automated Brand Sheet", category: "Portfolio", type: "image" },
  { src: systemsAutomatedCard, alt: "Systems Automated Business Card", category: "Portfolio", type: "image" },
  { src: systemsAutomatedInHand, alt: "Systems Automated Materials in Hand", category: "Portfolio", type: "image" },
  { src: systemsAutomatedBusinessCards, alt: "Systems Automated Business Cards", category: "Portfolio", type: "image" },
  { src: systemsAutomatedBrochure, alt: "Systems Automated Brochure", category: "Portfolio", type: "image" },
  { src: systemsAutomatedNotepad, alt: "Systems Automated Notepad", category: "Portfolio", type: "image" },
  { src: systemsAutomatedNFCCards, alt: "Systems Automated NFC Cards", category: "Portfolio", type: "image" },
  { src: systemsAutomatedLogo, alt: "Systems Automated Logo", category: "Portfolio", type: "image" },
  
  // Quartel & Associates - Professional Services
  { src: quartelBrandGrid, alt: "Quartel Brand Grid", category: "Portfolio", type: "image" },
  { src: quartelFinancialViz, alt: "Quartel Financial Visualization", category: "Portfolio", type: "image" },
  { src: quartelNetworkIcon, alt: "Quartel Network Icon", category: "Portfolio", type: "image" },
  { src: quartelSoftwareDev, alt: "Quartel Software Development", category: "Portfolio", type: "image" },
  { src: quartelTaxConsulting, alt: "Quartel Tax Consulting", category: "Portfolio", type: "image" },
  { src: quartelContactQuote, alt: "Quartel Contact Quote", category: "Portfolio", type: "image" },
  { src: quartelHeader, alt: "Quartel Header Design", category: "Portfolio", type: "image" },
  { src: quartelLogo, alt: "Quartel Logo", category: "Portfolio", type: "image" },
  { src: quartelBusinessCard, alt: "Quartel Business Card", category: "Portfolio", type: "image" },
  { src: quartelBrandGuide, alt: "Quartel Brand Guide", category: "Portfolio", type: "image" },
  
  // WEC (Warehouse Equipment Contractors) - Manufacturing & Logistics
  { src: wecDeliveringEfficiency, alt: "WEC Delivering Efficiency", category: "Portfolio", type: "image" },
  { src: wecProtectBusiness, alt: "WEC Protect Your Business", category: "Portfolio", type: "image" },
  
  // Vallen - Industrial Distribution
  { src: vallenProjectGretzky, alt: "Vallen Project Gretzky Documentation", category: "Portfolio", type: "image" },
].reverse(); // Reverse to show newest first

export function MediaGallery({ onClose, ...navProps }: MediaGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);

  const categories = ["All", "Brand", "Logos", "Portfolio"];

  const filteredItems = selectedCategory === "All" 
    ? mediaItems 
    : mediaItems.filter(item => item.category === selectedCategory);

  const handleImageError = (src: string) => {
    // Handle image error if needed
  };

  const openLightbox = (src: string) => {
    setSelectedImage(src);
    setCurrentImageIndex(filteredItems.findIndex(item => item.src === src));
  };

  const closeLightbox = () => {
    setSelectedImage(null);
  };

  const navigateImage = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentImageIndex(prev => prev === 0 ? filteredItems.length - 1 : prev - 1);
    } else {
      setCurrentImageIndex(prev => prev === filteredItems.length - 1 ? 0 : prev + 1);
    }
    setSelectedImage(filteredItems[currentImageIndex].src);
  };

  const handleDownload = (src: string, filename: string) => {
    const link = document.createElement('a');
    link.href = src;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-background theme-transition">
      {/* Full Navigation */}
      <SiteNavigation {...navProps} />

      {/* Category Filter - Added padding-top for fixed nav */}
      <div className="container mx-auto px-6 pt-24 pb-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Media Gallery</h1>
          <p className="text-muted-foreground">Digital Products & Brand Work</p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category)}
              className="hover:scale-105 transition-all duration-300"
            >
              {category}
              <span className="ml-2 text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                {category === "All" ? mediaItems.length : mediaItems.filter(item => item.category === category).length}
              </span>
            </Button>
          ))}
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredItems.map((item, index) => (
            <Card key={index} className="group cursor-pointer overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-0">
                <div className="relative aspect-square">
                  <ImageWithFallback
                    src={item.src}
                    alt={item.alt}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    onClick={() => openLightbox(item.src)}
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => openLightbox(item.src)}
                        className="bg-white/90 hover:bg-white text-black"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleDownload(item.src, item.alt)}
                        className="bg-white/90 hover:bg-white text-black"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {/* Category Badge */}
                  <div className="absolute top-2 left-2 bg-primary/90 text-primary-foreground px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {item.category}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center">
          <div className="relative max-w-7xl max-h-screen p-4">
            <ImageWithFallback
              src={selectedImage}
              alt="Gallery item"
              className="max-w-full max-h-full object-contain"
            />
            
            {/* Navigation Controls */}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigateImage('prev')}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-black"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigateImage('next')}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-black"
            >
              <ArrowRight className="h-4 w-4" />
            </Button>

            {/* Close Button */}
            <Button
              variant="secondary"
              size="sm"
              onClick={closeLightbox}
              className="absolute top-4 right-4 bg-white/90 hover:bg-white text-black"
            >
              <X className="h-4 w-4" />
            </Button>

            {/* Download Button */}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleDownload(selectedImage, filteredItems[currentImageIndex]?.alt || 'image')}
              className="absolute bottom-4 right-4 bg-white/90 hover:bg-white text-black"
            >
              <Download className="h-4 w-4" />
            </Button>

            {/* Image Counter */}
            <div className="absolute bottom-4 left-4 bg-white/90 text-black px-3 py-1 rounded text-sm">
              {currentImageIndex + 1} / {filteredItems.length}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
