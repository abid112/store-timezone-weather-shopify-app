import { useState, useEffect } from "react";
import {
  Page,
  Layout,
  Card,
  FormLayout,
  TextField,
  Select,
  Box,
  Text,
  BlockStack,
  Divider,
  Banner
} from "@shopify/polaris";
import { useLocation, useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Widget } from "@shared/schema";

async function fetchWidget(id: string): Promise<Widget> {
  const shopParam = new URLSearchParams(window.location.search).get("shop");
  const response = await fetch(`/api/widgets/${id}?shop=${shopParam}`, {
    headers: {
      "X-Shopify-Shop": shopParam || "",
    },
  });
  
  if (!response.ok) {
    throw new Error("Failed to fetch widget");
  }
  
  return response.json();
}

async function saveWidget(data: { id?: number; name: string; locationName: string; temperatureUnit: string; stylePreset: string; timezone: string }) {
  const shopParam = new URLSearchParams(window.location.search).get("shop");
  
  const payload = {
    name: data.name,
    locationName: data.locationName,
    temperatureUnit: data.temperatureUnit,
    stylePreset: data.stylePreset,
    timezone: data.timezone,
  };

  const url = data.id ? `/api/widgets/${data.id}?shop=${shopParam}` : `/api/widgets?shop=${shopParam}`;
  const method = data.id ? "PUT" : "POST";

  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Shop": shopParam || "",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to save widget");
  }

  return response.json();
}

export default function WidgetEditor() {
  const [_, setLocation] = useLocation();
  const [match, params] = useRoute("/edit/:id");
  const isEdit = !!match;
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [locationName, setLocationName] = useState("");
  const [unit, setUnit] = useState("C");
  const [style, setStyle] = useState("compact");
  const [timezone, setTimezone] = useState("UTC");

  const { data: widget, isLoading } = useQuery({
    queryKey: ["widget", params?.id],
    queryFn: () => fetchWidget(params!.id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (widget) {
      setName(widget.name);
      setLocationName(widget.locationName);
      setUnit(widget.temperatureUnit);
      setStyle(widget.stylePreset);
      setTimezone(widget.timezone);
    }
  }, [widget]);

  const saveMutation = useMutation({
    mutationFn: saveWidget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
      setLocation("/");
    },
  });

  const handleSave = () => {
    saveMutation.mutate({
      id: isEdit ? parseInt(params!.id) : undefined,
      name,
      locationName,
      temperatureUnit: unit,
      stylePreset: style,
      timezone,
    });
  };

  const WidgetPreview = () => {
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
            <span className="text-4xl">⛅</span>
            <div>
              <div className="font-bold text-xl">22°{unit}</div>
              <div className="text-sm text-gray-500">Partly Cloudy</div>
            </div>
          </div>
          
          {isCard && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Humidity: 45%</span>
              </div>
              <div className="mt-1 text-xs text-gray-400 uppercase tracking-wider">
                {locationName || "Select Location"}
              </div>
            </div>
          )}
          
          {style === 'compact' && (
             <div className="border-l border-gray-200 pl-3 ml-2">
               <div className="text-xs font-medium text-gray-800">{locationName || "City"}</div>
               <div className="text-[10px] text-gray-400 uppercase">Local Time: 10:42 AM</div>
             </div>
          )}
        </div>
      </div>
    );
  };

  if (isEdit && isLoading) {
    return (
      <Page title="Loading...">
        <Layout>
          <Layout.Section>
            <Card>
              <Text as="p" variant="bodyMd">Loading widget...</Text>
            </Card>
          </Layout.Section>
        </Layout>
      </Page>
    );
  }

  return (
    <Page
      backAction={{ content: "Widgets", onAction: () => setLocation("/") }}
      title={isEdit ? "Edit Widget" : "Create New Widget"}
      primaryAction={{
        content: "Save",
        onAction: handleSave,
        loading: saveMutation.isPending,
        disabled: !name || !locationName,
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
                <FormLayout.Group>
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
                  <Select
                    label="Timezone"
                    options={[
                      { label: "UTC", value: "UTC" },
                      { label: "America/New_York", value: "America/New_York" },
                      { label: "America/Los_Angeles", value: "America/Los_Angeles" },
                      { label: "Europe/London", value: "Europe/London" },
                      { label: "Asia/Tokyo", value: "Asia/Tokyo" },
                      { label: "Asia/Dhaka", value: "Asia/Dhaka" },
                    ]}
                    value={timezone}
                    onChange={setTimezone}
                  />
                </FormLayout.Group>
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
