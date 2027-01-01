import { Palette } from 'lucide-react';
import { useAdminTheme, type AdminTheme } from '@/contexts/AdminThemeContext';
import { Button } from './ui/button';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from './ui/dropdown-menu';

const palettes: Record<AdminTheme, [string, string, string]> = {
  'royal-burgundy': ['Royal Burgundy', '#751327', '#e9b967'],
  'royal-blue': ['Royal Blue', '#1349d4', '#86c4ff'],
  'deep-indigo': ['Deep Indigo', '#3733bf', '#b9bcff'],
  'ocean-teal': ['Ocean Teal', '#005b76', '#50d3bc'],
  'classic-gold': ['Classic Gold', '#211617', '#e99b20'],
  'hr-management': ['HR Management', '#363762', '#9288ed'],
};

export function PalettePicker() {
  const { adminTheme, rolePalette, setAdminTheme } = useAdminTheme();
  const choices: AdminTheme[] = ['royal-burgundy', rolePalette, 'classic-gold', 'hr-management'];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="Change colour"
          aria-label={'Change colour, current palette ' + palettes[adminTheme][0]}
          className="h-8 w-8 sm:h-9 sm:w-9 rounded-full shrink-0 text-primary">
          <Palette className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} collisionPadding={12} className="w-60 rounded-2xl p-2">
        <DropdownMenuLabel>Dashboard colour</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={adminTheme} onValueChange={value => setAdminTheme(value as AdminTheme)}>
          {choices.map(id => {
            const [label, base, accent] = palettes[id];
            return (
              <DropdownMenuRadioItem key={id} value={id}
                className="min-h-11 gap-3 rounded-xl cursor-pointer data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground">
                <span aria-hidden className="h-6 w-8 rounded-lg border border-border"
                  style={{ background: 'linear-gradient(125deg,' + base + ' 64%,' + accent + ' 65%)' }} />
                {label}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
