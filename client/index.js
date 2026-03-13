import { registerRootComponent } from 'expo';
import { View, Text, ScrollView } from 'react-native';
import React from 'react';
import App from './App';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }
  componentDidCatch(error, info) {
    this.setState({ error, info });
  }
  render() {
    if (this.state.error) {
      return (
        <ScrollView style={{ flex: 1, backgroundColor: '#111', padding: 16 }}>
          <Text style={{ color: 'red', fontSize: 14, fontWeight: 'bold', marginTop: 40 }}>
            {this.state.error.message}
          </Text>
          <Text style={{ color: '#ff9999', fontSize: 11, marginTop: 16 }}>
            {this.state.info?.componentStack}
          </Text>
          <Text style={{ color: '#aaaaaa', fontSize: 11, marginTop: 16 }}>
            {this.state.error.stack}
          </Text>
        </ScrollView>
      );
    }
    return this.props.children;
  }
}

function Root() {
  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

registerRootComponent(Root);