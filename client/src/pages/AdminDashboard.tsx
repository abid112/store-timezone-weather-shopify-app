import { useState } from "react";
import {
  Page,
  Layout,
  Card,
  ResourceList,
  ResourceItem,
  Text,
  Badge,
  Button,
  EmptyState,
  InlineStack,
  BlockStack
} from "@shopify/polaris";
import { useLocation } from "wouter";
import { PlusIcon, EditIcon, DeleteIcon, ViewIcon } from "lucide-react";

// Mock data type
export interface Widget {
  id: string;
  name: string;
  shop: string;
  location_name: string;
  temperature_unit: "C" | "F";
  style_preset: "compact" | "card" | "minimal";
  status: "active" | "draft";
  updated_at: string;
}

// Mock initial data
const MOCK_WIDGETS: Widget[] = [
  {
    id: "1",
    name: "Homepage Header Weather",
    shop: "my-dev-store.myshopify.com",
    location_name: "New York",
    temperature_unit: "F",
    style_preset: "compact",
    status: "active",
    updated_at: "Nov 23, 2025",
  },
  {
    id: "2",
    name: "Footer Weather",
    shop: "my-dev-store.myshopify.com",
    location_name: "London",
    temperature_unit: "C",
    style_preset: "minimal",
    status: "active",
    updated_at: "Nov 22, 2025",
  },
];

export default function AdminDashboard() {
  const [widgets, setWidgets] = useState<Widget[]>(MOCK_WIDGETS);
  const [_, setLocation] = useLocation();

  const handleDelete = (id: string) => {
    setWidgets(widgets.filter((w) => w.id !== id));
  };

  return (
    <Page
      title="Weather Widgets"
      primaryAction={{
        content: "Create Widget",
        onAction: () => setLocation("/new"),
      }}
      subtitle="Manage your weather widgets across your storefront"
    >
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {widgets.length === 0 ? (
              <EmptyState
                heading="Create your first weather widget"
                action={{
                  content: "Create Widget",
                  onAction: () => setLocation("/new"),
                }}
                image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
              >
                <p>Add a weather widget to your store to engage customers.</p>
              </EmptyState>
            ) : (
              <ResourceList
                resourceName={{ singular: "widget", plural: "widgets" }}
                items={widgets}
                renderItem={(item) => {
                  const { id, name, location_name, style_preset, updated_at } = item;
                  
                  return (
                    <ResourceItem
                      id={id}
                      url="#"
                      onClick={() => setLocation(`/edit/${id}`)}
                      accessibilityLabel={`View details for ${name}`}
                      shortcutActions={[
                        {
                          content: "Preview",
                          onAction: () => {}, // Ideally opens a modal
                          accessibilityLabel: "Preview",
                        },
                        {
                          content: "Delete",
                          onAction: () => handleDelete(id),
                          // destructive: true, // Removed to fix type error
                        }
                      ]}
                    >
                      <BlockStack gap="200">
                        <InlineStack align="space-between" blockAlign="center">
                          <BlockStack gap="100">
                            <Text variant="bodyMd" fontWeight="bold" as="h3">
                              {name}
                            </Text>
                            <Text variant="bodySm" as="span" tone="subdued">
                              {location_name} • {style_preset}
                            </Text>
                          </BlockStack>
                          <InlineStack gap="200">
                             <Badge tone="success">Active</Badge>
                             <Text variant="bodySm" as="span" tone="subdued">Updated {updated_at}</Text>
                          </InlineStack>
                        </InlineStack>
                      </BlockStack>
                    </ResourceItem>
                  );
                }}
              />
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
