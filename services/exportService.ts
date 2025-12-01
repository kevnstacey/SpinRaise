
import { PrizeWin } from '../types';

export const exportWinnersToCSV = (wins: PrizeWin[], filename: string = 'spinraise_winners.csv') => {
  // Define Headers
  const headers = [
    'Redemption Code', 
    'Prize Name', 
    'Email', 
    'Won At', 
    'Status', 
    'Redeemed At'
  ];
  
  // Map Data to Rows
  const rows = wins.map(win => [
    win.redemptionCode,
    win.prizeName.replace(/"/g, '""'), // Escape quotes
    win.email,
    new Date(win.wonAt).toLocaleString(),
    win.isRedeemed ? 'Redeemed' : 'Pending',
    win.redeemedAt ? new Date(win.redeemedAt).toLocaleString() : ''
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create Blob and Download Link
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
