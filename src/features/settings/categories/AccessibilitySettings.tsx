import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsSelect } from '../components/SettingsSelect';
import {
  SparklesIcon,
  EyeIcon,
  ChatBubbleBottomCenterTextIcon,
  CommandLineIcon
} from '@heroicons/react/24/outline';

export const AccessibilitySettings: React.FC = () => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [captionsDefault, setCaptionsDefault] = useState(true);
  const [screenReaderOptimization, setScreenReaderOptimization] = useState(true);
  const [textSizeScale, setTextSizeScale] = useState('normal');

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Accessibility"
        description="Manage reduced motion, screen reader support, text sizing, and video captions."
        showBackButton
      />

      <div className="space-y-6">
        {/* Motion & Visuals */}
        <SettingsGroup title="Motion and Visuals" description="Adjust animations and visual contrast for comfortable reading">
          <SettingsRow
            title="Reduce motion"
            description="Limits animations, prayer burst particle effects, and screen transitions"
            icon={SparklesIcon}
            control={<SettingsToggle checked={reducedMotion} onChange={setReducedMotion} />}
          />
          <SettingsRow
            title="High contrast mode"
            description="Increases color contrast between text, icons, and background surfaces"
            icon={EyeIcon}
            control={<SettingsToggle checked={highContrast} onChange={setHighContrast} />}
          />
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Scripture & font size scale"
              value={textSizeScale}
              onChange={setTextSizeScale}
              options={[
                { value: 'small', label: 'Small · Compact text' },
                { value: 'normal', label: 'Default · Recommended for most screens' },
                { value: 'large', label: 'Large · Comfortable reading' },
                { value: 'xlarge', label: 'Extra Large · Maximum readability' }
              ]}
              helperText="Scales font sizes across Bible reader chapters, feed posts, and messages."
            />
          </div>
        </SettingsGroup>

        {/* Media & Audio */}
        <SettingsGroup title="Media and Captions" description="Subtitles and video accessibility">
          <SettingsRow
            title="Always show closed captions"
            description="Automatically display subtitles on worship songs, testimonies, and sermons"
            icon={ChatBubbleBottomCenterTextIcon}
            control={<SettingsToggle checked={captionsDefault} onChange={setCaptionsDefault} />}
          />
          <SettingsRow
            title="Screen reader optimized descriptions"
            description="Provides extended semantic audio labels for prayer badges, verse markers, and icons"
            control={<SettingsToggle checked={screenReaderOptimization} onChange={setScreenReaderOptimization} />}
          />
        </SettingsGroup>
      </div>
    </div>
  );
};
