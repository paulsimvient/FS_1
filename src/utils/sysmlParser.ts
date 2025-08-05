import { SysMLDiagram, SysMLElement } from '../types/mbse'

export interface SysMLParseResult {
  success: boolean
  diagrams: SysMLDiagram[]
  errors: string[]
  warnings: string[]
}

export interface SysMLExportOptions {
  format: 'xml' | 'xmi' | 'svg' | 'png' | 'pdf'
  resolution?: 'standard' | 'high' | 'ultra'
  includeMetadata?: boolean
  compress?: boolean
}

export class SysMLParser {
  /**
   * Parse SysML XML/XMI content
   */
  static parseXML(content: string): SysMLParseResult {
    const result: SysMLParseResult = {
      success: false,
      diagrams: [],
      errors: [],
      warnings: []
    }

    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(content, 'text/xml')
      
      if (doc.documentElement.nodeName === 'parsererror') {
        result.errors.push('Invalid XML format')
        return result
      }

      // Check for XMI format
      if (doc.documentElement.namespaceURI?.includes('xmi')) {
        return this.parseXMI(doc)
      }

      // Check for SysML format
      if (doc.documentElement.namespaceURI?.includes('sysml')) {
        return this.parseSysML(doc)
      }

      // Generic XML parsing
      return this.parseGenericXML(doc)

    } catch (error) {
      result.errors.push(`XML parsing error: ${error}`)
      return result
    }
  }

  /**
   * Parse XMI (XML Metadata Interchange) format
   */
  private static parseXMI(doc: Document): SysMLParseResult {
    const result: SysMLParseResult = {
      success: false,
      diagrams: [],
      errors: [],
      warnings: []
    }

    try {
      // Extract diagrams from XMI
      const diagrams = doc.querySelectorAll('UML:Diagram, uml:Diagram')
      
      diagrams.forEach((diagramElement, index) => {
        const diagram: SysMLDiagram = {
          id: diagramElement.getAttribute('xmi:id') || `xmi-diagram-${index}`,
          name: diagramElement.getAttribute('name') || `XMI Diagram ${index + 1}`,
          type: this.determineDiagramType(diagramElement),
          tool: 'cameo', // Default for XMI
          url: '',
          elements: this.extractXMIElements(diagramElement),
          description: `Imported from XMI - ${diagramElement.getAttribute('name') || 'Unnamed'}`,
          lastModified: new Date().toISOString()
        }
        
        result.diagrams.push(diagram)
      })

      result.success = result.diagrams.length > 0
      if (result.diagrams.length === 0) {
        result.warnings.push('No diagrams found in XMI file')
      }

    } catch (error) {
      result.errors.push(`XMI parsing error: ${error}`)
    }

    return result
  }

  /**
   * Parse SysML-specific XML format
   */
  private static parseSysML(doc: Document): SysMLParseResult {
    const result: SysMLParseResult = {
      success: false,
      diagrams: [],
      errors: [],
      warnings: []
    }

    try {
      // Extract SysML diagrams
      const diagrams = doc.querySelectorAll('sysml:Diagram, Diagram')
      
      diagrams.forEach((diagramElement, index) => {
        const diagram: SysMLDiagram = {
          id: diagramElement.getAttribute('id') || `sysml-diagram-${index}`,
          name: diagramElement.getAttribute('name') || `SysML Diagram ${index + 1}`,
          type: this.determineDiagramType(diagramElement),
          tool: 'cameo', // Default for SysML
          url: '',
          elements: this.extractSysMLElements(diagramElement),
          description: `Imported from SysML - ${diagramElement.getAttribute('name') || 'Unnamed'}`,
          lastModified: new Date().toISOString()
        }
        
        result.diagrams.push(diagram)
      })

      result.success = result.diagrams.length > 0
      if (result.diagrams.length === 0) {
        result.warnings.push('No diagrams found in SysML file')
      }

    } catch (error) {
      result.errors.push(`SysML parsing error: ${error}`)
    }

    return result
  }

  /**
   * Parse generic XML format
   */
  private static parseGenericXML(doc: Document): SysMLParseResult {
    const result: SysMLParseResult = {
      success: false,
      diagrams: [],
      errors: [],
      warnings: []
    }

    try {
      // Look for common diagram elements
      const diagramSelectors = [
        'Diagram', 'diagram', 'UML:Diagram', 'uml:Diagram',
        'SysML:Diagram', 'sysml:Diagram', 'Block', 'block'
      ]

      let foundElements = 0
      diagramSelectors.forEach(selector => {
        const elements = doc.querySelectorAll(selector)
        foundElements += elements.length
      })

      if (foundElements > 0) {
        // Create a generic diagram from the XML structure
        const diagram: SysMLDiagram = {
          id: `generic-diagram-${Date.now()}`,
          name: doc.documentElement.getAttribute('name') || 'Generic XML Diagram',
          type: 'bdd',
          tool: 'unknown',
          url: '',
          elements: this.extractGenericElements(doc),
          description: 'Imported from generic XML format',
          lastModified: new Date().toISOString()
        }
        
        result.diagrams.push(diagram)
        result.success = true
        result.warnings.push('Parsed as generic XML format - some features may not be available')
      } else {
        result.errors.push('No recognizable diagram elements found in XML')
      }

    } catch (error) {
      result.errors.push(`Generic XML parsing error: ${error}`)
    }

    return result
  }

  /**
   * Extract elements from XMI format
   */
  private static extractXMIElements(diagramElement: Element): SysMLElement[] {
    const elements: SysMLElement[] = []
    
    // Look for UML elements
    const umlElements = diagramElement.querySelectorAll('UML:Class, UML:Block, uml:Class, uml:Block')
    
    umlElements.forEach((element, index) => {
      const sysmlElement: SysMLElement = {
        id: element.getAttribute('xmi:id') || `xmi-element-${index}`,
        name: element.getAttribute('name') || `Element ${index + 1}`,
        type: 'block',
        diagramType: 'bdd',
        tool: 'cameo',
        url: '',
        children: [],
        properties: this.extractElementProperties(element)
      }
      
      elements.push(sysmlElement)
    })

    return elements
  }

  /**
   * Extract elements from SysML format
   */
  private static extractSysMLElements(diagramElement: Element): SysMLElement[] {
    const elements: SysMLElement[] = []
    
    // Look for SysML elements
    const sysmlElements = diagramElement.querySelectorAll('Block, block, Requirement, requirement')
    
    sysmlElements.forEach((element, index) => {
      const elementType = element.tagName.toLowerCase()
      const sysmlElement: SysMLElement = {
        id: element.getAttribute('id') || `sysml-element-${index}`,
        name: element.getAttribute('name') || `Element ${index + 1}`,
        type: elementType === 'requirement' ? 'requirement' : 'block',
        diagramType: 'bdd',
        tool: 'cameo',
        url: '',
        children: [],
        properties: this.extractElementProperties(element)
      }
      
      elements.push(sysmlElement)
    })

    return elements
  }

  /**
   * Extract elements from generic XML
   */
  private static extractGenericElements(doc: Document): SysMLElement[] {
    const elements: SysMLElement[] = []
    
    // Look for any element with a name attribute
    const namedElements = doc.querySelectorAll('[name]')
    
    namedElements.forEach((element, index) => {
      const sysmlElement: SysMLElement = {
        id: element.getAttribute('id') || `generic-element-${index}`,
        name: element.getAttribute('name') || `Element ${index + 1}`,
        type: 'block',
        diagramType: 'bdd',
        tool: 'unknown',
        url: '',
        children: [],
        properties: this.extractElementProperties(element)
      }
      
      elements.push(sysmlElement)
    })

    return elements
  }

  /**
   * Extract properties from an XML element
   */
  private static extractElementProperties(element: Element): Record<string, string> {
    const properties: Record<string, string> = {}
    
    // Extract attributes as properties
    Array.from(element.attributes).forEach(attr => {
      if (attr.name !== 'id' && attr.name !== 'name') {
        properties[attr.name] = attr.value
      }
    })

    // Look for nested property elements
    const propertyElements = element.querySelectorAll('property, Property, attribute, Attribute')
    propertyElements.forEach(prop => {
      const name = prop.getAttribute('name') || prop.getAttribute('key')
      const value = prop.getAttribute('value') || prop.textContent
      if (name && value) {
        properties[name] = value
      }
    })

    return properties
  }

  /**
   * Determine diagram type from element
   */
  private static determineDiagramType(element: Element): 'bdd' | 'ibd' | 'req' | 'act' | 'seq' {
    const type = element.getAttribute('type') || element.getAttribute('diagramType') || ''
    const name = element.getAttribute('name') || ''
    
    if (type.includes('bdd') || name.toLowerCase().includes('block definition')) return 'bdd'
    if (type.includes('ibd') || name.toLowerCase().includes('internal block')) return 'ibd'
    if (type.includes('req') || name.toLowerCase().includes('requirement')) return 'req'
    if (type.includes('act') || name.toLowerCase().includes('activity')) return 'act'
    if (type.includes('seq') || name.toLowerCase().includes('sequence')) return 'seq'
    
    return 'bdd' // Default
  }

  /**
   * Validate SysML file format
   */
  static validateFile(file: File): { valid: boolean; format?: string; errors: string[] } {
    const errors: string[] = []
    const fileName = file.name.toLowerCase()
    
    // Check file extension
    const supportedExtensions = ['.xml', '.xmi', '.svg', '.png', '.jpg', '.jpeg']
    const extension = fileName.substring(fileName.lastIndexOf('.'))
    
    if (!supportedExtensions.includes(extension)) {
      errors.push(`Unsupported file extension: ${extension}`)
      return { valid: false, errors }
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      errors.push('File size exceeds 10MB limit')
      return { valid: false, errors }
    }

    // Determine format
    let format = 'unknown'
    if (extension === '.xml' || extension === '.xmi') {
      format = 'xml'
    } else if (extension === '.svg') {
      format = 'svg'
    } else if (['.png', '.jpg', '.jpeg'].includes(extension)) {
      format = 'image'
    }

    return { valid: errors.length === 0, format, errors }
  }

  /**
   * Export diagram to various formats
   */
  static exportDiagram(diagram: SysMLDiagram, options: SysMLExportOptions): string {
    switch (options.format) {
      case 'xml':
        return this.exportToXML(diagram, options)
      case 'xmi':
        return this.exportToXMI(diagram, options)
      case 'svg':
        return this.exportToSVG(diagram, options)
      case 'png':
      case 'pdf':
        return this.exportToImage(diagram, options)
      default:
        throw new Error(`Unsupported export format: ${options.format}`)
    }
  }

  /**
   * Export to SysML XML format
   */
  private static exportToXML(diagram: SysMLDiagram, options: SysMLExportOptions): string {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sysml:Diagram xmlns:sysml="http://www.omg.org/spec/SysML/20100801/SysML" 
               id="${diagram.id}" 
               name="${diagram.name}" 
               type="${diagram.type}">
  ${options.includeMetadata ? `
  <metadata>
    <tool>${diagram.tool}</tool>
    <lastModified>${diagram.lastModified}</lastModified>
    <description>${diagram.description}</description>
  </metadata>
  ` : ''}
  <elements>
    ${diagram.elements.map(element => `
    <element id="${element.id}" name="${element.name}" type="${element.type}">
      ${Object.entries(element.properties).map(([key, value]) => 
        `<property name="${key}" value="${value}"/>`
      ).join('\n      ')}
    </element>
    `).join('\n    ')}
  </elements>
</sysml:Diagram>`
    
    return xml
  }

  /**
   * Export to XMI format
   */
  private static exportToXMI(diagram: SysMLDiagram, options: SysMLExportOptions): string {
    const xmi = `<?xml version="1.0" encoding="UTF-8"?>
<xmi:XMI xmlns:xmi="http://www.omg.org/spec/XMI/20131001" 
         xmlns:uml="http://www.eclipse.org/uml2/5.0.0/UML">
  <uml:Diagram xmi:id="${diagram.id}" name="${diagram.name}">
    ${diagram.elements.map(element => `
    <uml:Class xmi:id="${element.id}" name="${element.name}">
      ${Object.entries(element.properties).map(([key, value]) => 
        `<ownedAttribute name="${key}" value="${value}"/>`
      ).join('\n      ')}
    </uml:Class>
    `).join('\n    ')}
  </uml:Diagram>
</xmi:XMI>`
    
    return xmi
  }

  /**
   * Export to SVG format
   */
  private static exportToSVG(diagram: SysMLDiagram, options: SysMLExportOptions): string {
    const width = options.resolution === 'high' ? 3840 : options.resolution === 'ultra' ? 7680 : 1920
    const height = options.resolution === 'high' ? 2160 : options.resolution === 'ultra' ? 4320 : 1080
    
    const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      .diagram-title { font-family: Arial, sans-serif; font-size: 24px; fill: #ffffff; }
      .element { font-family: Arial, sans-serif; font-size: 14px; fill: #ffffff; }
      .element-box { fill: #374151; stroke: #6b7280; stroke-width: 2; }
    </style>
  </defs>
  <rect width="100%" height="100%" fill="#1f2937"/>
  <text x="50%" y="40" text-anchor="middle" class="diagram-title">${diagram.name}</text>
  ${diagram.elements.map((element, index) => {
    const x = 100 + (index * 200)
    const y = 100 + (index * 150)
    return `
    <g transform="translate(${x}, ${y})">
      <rect width="120" height="80" class="element-box" rx="5"/>
      <text x="60" y="25" text-anchor="middle" class="element">${element.name}</text>
      <text x="60" y="45" text-anchor="middle" class="element" font-size="10">${element.type}</text>
    </g>`
  }).join('\n  ')}
</svg>`
    
    return svg
  }

  /**
   * Export to image format (PNG/PDF)
   */
  private static exportToImage(diagram: SysMLDiagram, options: SysMLExportOptions): string {
    // This would typically use a canvas or server-side rendering
    // For now, return a data URL placeholder
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    if (!ctx) {
      throw new Error('Canvas not supported')
    }

    const width = options.resolution === 'high' ? 3840 : options.resolution === 'ultra' ? 7680 : 1920
    const height = options.resolution === 'high' ? 2160 : options.resolution === 'ultra' ? 4320 : 1080
    
    canvas.width = width
    canvas.height = height

    // Draw background
    ctx.fillStyle = '#1f2937'
    ctx.fillRect(0, 0, width, height)

    // Draw title
    ctx.fillStyle = '#ffffff'
    ctx.font = '48px Arial'
    ctx.textAlign = 'center'
    ctx.fillText(diagram.name, width / 2, 80)

    // Draw elements
    ctx.font = '24px Arial'
    diagram.elements.forEach((element, index) => {
      const x = 200 + (index * 400)
      const y = 200 + (index * 300)
      
      // Draw element box
      ctx.fillStyle = '#374151'
      ctx.fillRect(x, y, 200, 100)
      ctx.strokeStyle = '#6b7280'
      ctx.lineWidth = 4
      ctx.strokeRect(x, y, 200, 100)
      
      // Draw element text
      ctx.fillStyle = '#ffffff'
      ctx.textAlign = 'center'
      ctx.fillText(element.name, x + 100, y + 40)
      ctx.font = '16px Arial'
      ctx.fillText(element.type, x + 100, y + 70)
    })

    return canvas.toDataURL('image/png')
  }
} 