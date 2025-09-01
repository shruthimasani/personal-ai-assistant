import React from 'react';

// Style objects for inline CSS
const styles = {
  page: {
    minHeight: '100vh',
    height: '100vh', // Optional: ensures full viewport height
    backgroundColor: '#f0f4f8', // A slightly richer background color
    background: 'linear-gradient(to bottom right, #eef2f5, #ffffff)', // Subtle gradient
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif',
    color: '#1f2937',
    padding: '3rem 4rem', // Increased padding for a better look on wide screens
    boxSizing: 'border-box',
    width: '100%',
    overflowY: 'scroll', // Always show vertical scrollbar to ensure scrolling
  },

  container: {
    maxWidth: '100%', // Changed to 100% to fill the page width
    margin: '0 auto',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '1.5rem', // Softer corners
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  // ...existing code...
  },
  content: {
    padding: '3rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2.5rem',
  },
  mainHeading: {
    fontSize: '3rem',
    fontWeight: '800',
    color: '#111827',
    lineHeight: '1.1',
    margin: '0',
  },
  mayaText: {
    color: '#3b82f6', // A vibrant blue
    background: 'linear-gradient(to right, #3b82f6, #60a5fa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subHeading: {
    marginTop: '1rem',
    fontSize: '1.125rem',
    color: '#4b5563',
  },
  introParagraph: {
    fontSize: '1.125rem',
    color: '#374151',
    lineHeight: '1.7',
    textAlign: 'center',
    margin: '0 0 2.5rem 0',
    padding: '1.5rem 0',
    borderTop: '1px solid #e5e7eb',
    borderBottom: '1px solid #e5e7eb',
  },
  sectionsContainer: {
    display: 'flex',
    flexWrap: 'wrap', // This makes it responsive
    gap: '2.5rem',
  },
  section: {
    flex: '1 1 300px', // Flexbox for responsive columns
  },
  sectionTitle: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '1rem',
    borderLeft: '4px solid #3b82f6',
    paddingLeft: '1rem',
  },
  paragraph: {
    color: '#4b5563',
    lineHeight: '1.6',
  },
  list: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  listItem: {
    display: 'flex',
    alignItems: 'flex-start',
  },
  // Why Choose Us Section
  whyChooseUsSection: {
    marginTop: '3rem',
    paddingTop: '2rem',
    borderTop: '1px solid #e5e7eb',
  },
  whyChooseUsTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1f2937',
    marginBottom: '1.5rem',
    textAlign: 'center',
  },
  whyChooseUsGrid: {
    display: 'flex',
    flexWrap: 'wrap', // Responsive grid
    gap: '1.5rem',
    justifyContent: 'center',
  },
  whyChooseUsItem: {
    flex: '1 1 180px',
    padding: '1.5rem',
    borderRadius: '0.75rem',
    textAlign: 'center',
    fontWeight: '600',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  // Specific item colors
  itemBlue: { backgroundColor: '#eff6ff', color: '#1e40af' },
  itemGreen: { backgroundColor: '#f0fdf4', color: '#166534' },
  itemPurple: { backgroundColor: '#f5f3ff', color: '#5b21b6' },
  itemYellow: { backgroundColor: '#fefce8', color: '#854d0e' },
};


// A simple checkmark icon component to use in the lists
const CheckIcon = () => (
  <svg
    style={{ width: '1.25rem', height: '1.25rem', marginRight: '0.5rem', color: '#3b82f6', flexShrink: 0 }}
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
  </svg>
);

// The main About component with modern styling
const About = () => (
  <div style={styles.page}>
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.content}>
          
          <header style={styles.header}>
            <h1 style={styles.mainHeading}>
              About <span style={styles.mayaText}>Maya</span>
            </h1>
            <p style={styles.subHeading}>
              Your personal AI assistant designed to revolutionize productivity.
            </p>
          </header>
          
          <p style={styles.introParagraph}>
            <strong>Maya</strong> seamlessly integrates intelligent features to help you manage tasks, communicate, and analyze data—all in one place. Built with a modern tech stack including React, FastAPI, and Celery, Maya is crafted to simplify your digital life.
          </p>
          
          <div style={styles.sectionsContainer}>
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Our Mission</h2>
              <p style={styles.paragraph}>
                To empower users to achieve more with smart automation, natural language understanding, and secure, user-friendly interfaces. Maya adapts to your workflow, making everyday tasks effortless and efficient.
              </p>
            </section>
            
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Technologies Used</h2>
              <ul style={styles.list}>
                <li style={styles.listItem}><CheckIcon /><span><strong>Frontend:</strong> React.js</span></li>
                <li style={styles.listItem}><CheckIcon /><span><strong>Backend:</strong> FastAPI, Celery, Redis</span></li>
                <li style={styles.listItem}><CheckIcon /><span><strong>AI Services:</strong> OpenAI, Gemini, Custom NLU</span></li>
                <li style={styles.listItem}><CheckIcon /><span><strong>Security:</strong> JWT, OAuth</span></li>
              </ul>
            </section>
          </div>


        </div>
      </div>
    </div>
  </div>
);

// App component to render the page
const App = () => {
  return <About />;
};

export default App;

