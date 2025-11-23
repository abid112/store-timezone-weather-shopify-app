import { useState } from "react";
import {
  Page,
  Layout,
  Card,
  ResourceList,
  ResourceItem,
  Text,
  Badge,
  EmptyState,
  InlineStack,
  BlockStack
} from "@shopify/polaris";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Widget } from "@shared/schema";

async function fetchWidgets(): Promise<Widget[]> {
  const shopParam = new URLSearchParams(window.location.search).get("shop");
  const response = await fetch(`/api/widgets?shop=${shopParam}`, {
    headers: {
      "X-Shopify-Shop": shopParam || "",
    },
  });
  
  if (!response.ok) {
    throw new Error("Failed to fetch widgets");
  }
  
  return response.json();
}

async function deleteWidget(id: number): Promise<void> {
  const shopParam = new URLSearchParams(window.location.search).get("shop");
  const response = await fetch(`/api/widgets/${id}?shop=${shopParam}`, {
    method: "DELETE",
    headers: {
      "X-Shopify-Shop": shopParam || "",
    },
  });
  
  if (!response.ok) {
    throw new Error("Failed to delete widget");
  }
}

export default function AdminDashboard() {
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: widgets = [], isLoading } = useQuery({
    queryKey: ["widgets"],
    queryFn: fetchWidgets,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteWidget,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["widgets"] });
    },
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this widget?")) {
      deleteMutation.mutate(id);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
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
            {isLoading ? (
              <div style={{ padding: "40px", textAlign: "center" }}>
                <Text as="p" variant="bodyMd" tone="subdued">Loading widgets...</Text>
              </div>
            ) : widgets.length === 0 ? (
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
                  const { id, name, locationName, stylePreset, updatedAt } = item;
                  
                  return (
                    <ResourceItem
                      id={id.toString()}
                      url="#"
                      onClick={() => setLocation(`/edit/${id}`)}
                      accessibilityLabel={`View details for ${name}`}
                      shortcutActions={[
                        {
                          content: "Preview",
                          onAction: () => {
                            window.open(`/widget/render/${id}`, "_blank");
                          },
                          accessibilityLabel: "Preview",
                        },
                        {
                          content: "Delete",
                          onAction: () => handleDelete(id),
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
                              {locationName} • {stylePreset}
                            </Text>
                          </BlockStack>
                          <InlineStack gap="200">
                             <Badge tone="success">Active</Badge>
                             <Text variant="bodySm" as="span" tone="subdued">
                               Updated {formatDate(updatedAt.toString())}
                             </Text>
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
