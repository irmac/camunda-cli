import { formatTableWithWrapping, calculateOptimalColumnWidths } from './table-formatter';

describe('table-formatter', () => {
  describe('calculateOptimalColumnWidths', () => {
    it('should calculate widths based on content length', () => {
      const data = [
        ['Short', 'Medium length text', 'This is a very long message that should get more space'],
        ['A', 'Brief', 'Another long message that needs adequate display space'],
      ];
      
      const headers = ['Col1', 'Col2', 'Col3'];
      const maxWidth = 100;
      
      const widths = calculateOptimalColumnWidths(data, headers, maxWidth);
      
      expect(widths).toHaveLength(3);
      expect(widths.reduce((sum, w) => sum + w, 0)).toBeLessThanOrEqual(maxWidth);
      // The longest column should get more space
      expect(widths[2]).toBeGreaterThan(widths[0]);
    });

    it('should handle minimum column widths', () => {
      const data = [['A', 'B', 'C']];
      const headers = ['Very Long Header Name', 'Short', 'Medium Header'];
      const maxWidth = 50;
      
      const widths = calculateOptimalColumnWidths(data, headers, maxWidth);
      
      // Each column should get at least space for its header
      expect(widths[0]).toBeGreaterThanOrEqual(10); // minimum reasonable width
    });
  });

  describe('formatTableWithWrapping', () => {
    it('should wrap text to fit within column widths', () => {
      const data = [
        ['Short message', '2023-10-01T10:00:00', 'TaskA', 'TaskA', 'instance-123'],
        ['This is a very long error message that should wrap properly within the available column space', '2023-10-01T11:00:00', 'TaskB', 'TaskB', 'instance-456'],
      ];
      
      const headers = ['Message', 'Timestamp', 'Activity', 'Failing Activity', 'Instance'];
      
      const result = formatTableWithWrapping(data, headers);
      
      expect(result).toBeTruthy();
      expect(result).toContain('Short message');
      expect(result).toContain('This is a very long error');
      expect(result).not.toContain('...'); // Should not truncate with ellipsis
    });

    it('should handle empty or null values gracefully', () => {
      const data = [
        ['', null, undefined, 'Valid text', ''],
      ];
      
      const headers = ['Col1', 'Col2', 'Col3', 'Col4', 'Col5'];
      
      const result = formatTableWithWrapping(data, headers);
      
      expect(result).toBeTruthy();
      expect(result).toContain('Valid');
    });
  });
});