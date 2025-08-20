import Table from 'cli-table3';
import chalk from 'chalk';

export type TableData = (string | null | undefined)[][];
export type TableHeaders = string[];

/**
 * Calculates optimal column widths based on content length and available terminal width
 */
export const calculateOptimalColumnWidths = (
  data: TableData,
  headers: TableHeaders,
  maxTotalWidth: number = process.stdout.columns || 120
): number[] => {
  const minColumnWidth = 10; // Minimum width for readability
  const padding = 6; // Table padding and borders
  const availableWidth = maxTotalWidth - padding;
  
  // Calculate content lengths for each column
  const columnLengths: number[] = headers.map((header, colIndex) => {
    // Start with header length
    let maxLength = header.length;
    
    // Check each row for this column
    data.forEach(row => {
      const cellContent = String(row[colIndex] || '');
      maxLength = Math.max(maxLength, cellContent.length);
    });
    
    return Math.max(maxLength, minColumnWidth);
  });
  
  const totalDesiredWidth = columnLengths.reduce((sum, width) => sum + width, 0);
  
  // If total desired width fits, use it
  if (totalDesiredWidth <= availableWidth) {
    return columnLengths;
  }
  
  // Otherwise, proportionally scale down
  const scale = availableWidth / totalDesiredWidth;
  return columnLengths.map(width => Math.max(minColumnWidth, Math.floor(width * scale)));
};

/**
 * Wraps text to fit within a specified width
 */
export const wrapText = (text: string, width: number): string[] => {
  if (!text || text.length === 0) {
    return [''];
  }
  
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';
  
  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    
    if (testLine.length <= width) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        // Word is longer than width, force break
        lines.push(word.substring(0, width));
        currentLine = word.substring(width);
      }
    }
  }
  
  if (currentLine) {
    lines.push(currentLine);
  }
  
  return lines.length > 0 ? lines : [''];
};

/**
 * Formats a table with proper text wrapping and dynamic column widths
 */
export const formatTableWithWrapping = (
  data: TableData,
  headers: TableHeaders,
  options: {
    maxWidth?: number;
    colorizeHeaders?: boolean;
    headerColor?: (text: string) => string;
  } = {}
): string => {
  const {
    maxWidth = process.stdout.columns || 120,
    colorizeHeaders = true,
    headerColor = chalk.cyan
  } = options;
  
  if (data.length === 0) {
    return '';
  }
  
  const columnWidths = calculateOptimalColumnWidths(data, headers, maxWidth);
  
  // Prepare table headers
  const tableHeaders = colorizeHeaders 
    ? headers.map(header => headerColor(header))
    : headers;
  
  const table = new Table({
    head: tableHeaders,
    colWidths: columnWidths,
    style: { head: [], border: [] },
    wordWrap: true,
  });
  
  // Process each row
  data.forEach(row => {
    const wrappedRow = row.map((cell, colIndex) => {
      const cellContent = String(cell || '');
      const width = columnWidths[colIndex] - 2; // Account for cell padding
      
      // For very narrow columns, just truncate
      if (width < 8) {
        return cellContent.length > width - 1 
          ? cellContent.substring(0, width - 1) + '…'
          : cellContent;
      }
      
      // Use text wrapping for wider columns
      const wrappedLines = wrapText(cellContent, width);
      return wrappedLines.join('\n');
    });
    
    table.push(wrappedRow);
  });
  
  return table.toString();
};

/**
 * Enhanced formatter specifically for incident details
 */
export const formatIncidentDetailsTable = (
  incidents: Array<{
    message?: string;
    timestamp: string;
    activity?: string;
    failingActivity?: string;
    processInstance: string;
  }>,
  options: {
    maxWidth?: number;
  } = {}
): string => {
  const headers = ['Message', 'Timestamp', 'Activity', 'Failing Activity', 'Process Instance'];
  
  const data: TableData = incidents.map(incident => [
    incident.message || 'No message',
    incident.timestamp,
    incident.activity || 'N/A',
    incident.failingActivity || 'N/A',
    incident.processInstance,
  ]);
  
  return formatTableWithWrapping(data, headers, {
    maxWidth: options.maxWidth,
    colorizeHeaders: true,
    headerColor: chalk.cyan,
  });
};