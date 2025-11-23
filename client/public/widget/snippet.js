(function() {
  function initWeatherWidgets() {
    const widgets = document.querySelectorAll('.shopify-weather-widget-container');
    
    widgets.forEach(widget => {
      const widgetId = widget.dataset.shopifyWidgetId;
      const apiHost = widget.dataset.apiHost;
      
      if (!widgetId) return;

      // In a real app, this would fetch from the backend
      // fetch(`${apiHost}/widget/render/${widgetId}`)
      //   .then(res => res.json())
      //   .then(data => renderWidget(widget, data));
      
      // Mock Rendering for the snippet
      widget.innerHTML = `
        <div style="
          display: inline-flex; 
          align-items: center; 
          gap: 12px; 
          padding: 12px 20px; 
          background: white; 
          border-radius: 8px; 
          box-shadow: 0 2px 8px rgba(0,0,0,0.08); 
          font-family: sans-serif;
        ">
          <div style="font-size: 24px;">⛅</div>
          <div>
            <div style="font-weight: bold; font-size: 16px;">22°C</div>
            <div style="font-size: 12px; color: #666;">New York</div>
          </div>
        </div>
      `;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWeatherWidgets);
  } else {
    initWeatherWidgets();
  }
})();
