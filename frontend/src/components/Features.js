import React from 'react';

// Style objects for inline CSS
const styles = {
  page: {
    minHeight: '100vh',      // minimum height
    height: '100vh',         // full viewport height
    backgroundColor: '#f0f4f8',
    background: 'linear-gradient(to bottom right, #eef2f5, #ffffff)',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    color: '#1f2937',
    padding: '3rem 4rem',
    boxSizing: 'border-box',
    marginRight: '800px',
    width: '100%',
    overflowY: 'scroll',      // ensures the scrollbar is always visible
  },


  container: {
    maxWidth: '100%',
    margin: '0 auto',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '1.5rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  // ...existing code...
  },
  content: {
    padding: '3rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem',
    borderBottom: '1px solid #e5e7eb',
    paddingBottom: '2.5rem',
  },
  mainHeading: {
    fontSize: '3rem',
    fontWeight: '800',
    color: '#111827',
    lineHeight: '1.1',
    margin: '0',
  },
  featuresText: {
    color: '#16a34a', // A nice green color for features
    background: 'linear-gradient(to right, #22c55e, #16a34a)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  featuresList: {
    display: 'grid',
    // Responsive grid: 1 column on small screens, 2 on medium, 3 on large
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '2rem',
  },
  featureItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1.5rem',
    padding: '1.5rem',
    backgroundColor: '#f9fafb',
    borderRadius: '1rem',
    border: '1px solid #f3f4f6',
    transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
  },
  featureIcon: {
    fontSize: '2.5rem',
    lineHeight: '1', // Ensures icon aligns well
    marginTop: '0.25rem',
  },
  featureTextContainer: {},
  featureTitle: {
    fontWeight: '700',
    fontSize: '1.25rem',
    color: '#111827',
    margin: '0 0 0.5rem 0',
  },
  featureDescription: {
    margin: 0,
    color: '#4b5563',
    lineHeight: '1.6',
  },
};

// Component for individual features to apply hover effects via state
const FeatureItem = ({ icon, title, description }) => {
  const [isHovered, setIsHovered] = React.useState(false);

  const hoverStyle = {
    transform: 'translateY(-5px)',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  };

  return (
    <div
      style={{ ...styles.featureItem, ...(isHovered ? hoverStyle : {}) }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <span style={styles.featureIcon}>{icon}</span>
      <div style={styles.featureTextContainer}>
        <h3 style={styles.featureTitle}>{title}</h3>
        <p style={styles.featureDescription}>{description}</p>
      </div>
    </div>
  );
};


const Features = () => (
  <div style={styles.page}>
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.content}>
          <header style={styles.header}>
            <h1 style={styles.mainHeading}>
              Key <span style={styles.featuresText}>Features</span>
            </h1>
          </header>

          <div style={styles.featuresList}>
            <FeatureItem
              icon="🤖"
              title="Intelligent Chatbot"
              description="Conversational AI for smart, context-aware interactions."
            />
            <FeatureItem
              icon="📝"
              title="Task Management"
              description="Create, track, and organize your tasks efficiently."
            />
            <FeatureItem
              icon="📊"
              title="Analytics Dashboard"
              description="Visualize your productivity and insights in real time."
            />
            <FeatureItem
              icon="🎤"
              title="Voice-to-Text Service"
              description="Convert speech to text for hands-free operation."
            />
            <FeatureItem
              icon="🔒"
              title="Secure Authentication"
              description="Robust security with JWT and OAuth integration."
            />
            <FeatureItem
              icon="⚡"
              title="Real-time Updates"
              description="Instant notifications and live data sync across devices."
            />
          </div>
        </div>
      </div>
    </div>
  </div>
);


// App component to render the page
const App = () => {
  return <Features />;
};

export default App;
