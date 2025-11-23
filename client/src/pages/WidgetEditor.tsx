import { useState, useEffect } from "react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Select,
  Button,
  Box,
  Text,
  BlockStack,
  InlineStack,
  Divider,
  Banner
} from "@shopify/polaris";
import { useLocation, useRoute } from "wouter";

// Mock Weather Data for Preview
const MOCK_WEATHER = {
  temp_c: 22,
  temp_f: 71.6,
  condition: "Partly Cloudy",
  icon: "⛅",
  humidity: "45%",
  wind: "12 km/h"
};

export default function WidgetEditor() {
  const [_, setLocation] = useLocation();
  const [match, params] = useRoute("/edit/:id");
  const isEdit = !!match;

  const [name, setName] = useState(isEdit ? "Homepage Header Weather" : "");
  const [locationName, setLocationName] = useState(isEdit ? "New York" : "");
  const [unit, setUnit] = useState("C");
  const [style, setStyle] = useState("compact");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setLocation("/");
    }, 800);
  };

  // Preview Component
  const WidgetPreview = () => {
    const isCompact = style === "compact";
    const isCard = style === "card";
    
    return (
      <div className="p-6 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center min-h-[200px]">
        <div 
          className={`
            bg-white shadow-sm rounded-md overflow-hidden transition-all duration-300
            ${isCard ? 'p-6 min-w-[250px]' : 'p-3 flex items-center gap-3'}
            ${style === 'minimal' ? 'bg-transparent shadow-none border border-gray-300' : ''}
          `}
        >
          <div className="flex items-center gap-2">
            <span className="text-4xl">{MOCK_WEATHER.icon}</span>
            <div>
              <div className="font-bold text-xl">
                {unit === "C" ? MOCK_WEATHER.temp_c : MOCK_WEATHER.temp_f}°{unit}
              </div>
              <div className="text-sm text-gray-500">{MOCK_WEATHER.condition}</div>
            </div>
          </div>
          
          {isCard && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Humidity: {MOCK_WEATHER.humidity}</span>
              </div>
              <div className="mt-1 text-xs text-gray-400 uppercase tracking-wider">
                {locationName || "Select Location"}
              </div>
            </div>
          )}
          
          {isCompact && (
             <div className="border-l border-gray-200 pl-3 ml-2">
               <div className="text-xs font-medium text-gray-800">{locationName || "City"}</div>
               <div className="text-[10px] text-gray-400 uppercase">Local Time: 10:42 AM</div>
             </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Page
      backAction={{ content: "Widgets", onAction: () => setLocation("/") }}
      title={isEdit ? "Edit Widget" : "Create New Widget"}
      primaryAction={{
        content: "Save",
        onAction: handleSave,
        loading: isSaving,
      }}
    >
      <Layout>
        <Layout.Section>
          <Card>
            <BlockStack gap="500">
              <Text variant="headingMd" as="h2">Configuration</Text>
              <FormLayout>
                <TextField
                  label="Widget Name"
                  value={name}
                  onChange={setName}
                  autoComplete="off"
                  placeholder="e.g. Homepage Header"
                />
                <FormLayout.Group>
                  <TextField
                    label="Location (City)"
                    value={locationName}
                    onChange={setLocationName}
                    autoComplete="off"
                    placeholder="e.g. London"
                  />
                  <Select
                    label="Temperature Unit"
                    options={[
                      { label: "Celsius (°C)", value: "C" },
                      { label: "Fahrenheit (°F)", value: "F" },
                    ]}
                    value={unit}
                    onChange={setUnit}
                  />
                </FormLayout.Group>
                <Select
                  label="Style Preset"
                  options={[
                    { label: "Compact (Header/Footer)", value: "compact" },
                    { label: "Card (Sidebar)", value: "card" },
                    { label: "Minimal (Clean)", value: "minimal" },
                  ]}
                  value={style}
                  onChange={setStyle}
                />
              </FormLayout>
            </BlockStack>
          </Card>
        </Layout.Section>
        
        <Layout.Section variant="oneThird">
          <Card>
            <BlockStack gap="400">
              <Text variant="headingMd" as="h2">Preview</Text>
              <Box paddingBlockEnd="400">
                 <Text variant="bodySm" as="p" tone="subdued">
                   This is how your widget will appear on the storefront.
                 </Text>
              </Box>
              <WidgetPreview />
              
              <Divider />
              
              <Banner tone="info">
                 <p>To install, add the "Weather Widget" block in your Theme Editor.</p>
              </Banner>
            </BlockStack>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
