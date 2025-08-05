# Location Testing Features

## Overview
The Cesium view now includes 20 pre-configured testing locations with comprehensive data relevant to XM30 combat vehicle testing. Users can select locations from a dropdown menu and the globe will automatically fly to the selected position.

## Features

### Location Dropdown
- **20 Testing Locations**: Comprehensive list of military testing facilities and environments
- **Real-time Navigation**: Globe automatically flies to selected location
- **Location Information Panel**: Detailed information about each testing facility

### Location Categories
1. **Ballistic Testing** (1 location)
   - Aberdeen Proving Ground - Primary ballistic protection testing

2. **Environmental Testing** (8 locations)
   - Yuma Proving Ground - Desert testing
   - Cold Regions Test Center - Arctic testing
   - Fort Drum - Cold weather testing
   - Fort Carson - High altitude testing
   - Joint Base Lewis-McChord - Pacific Northwest testing
   - Fort Wainwright - Arctic operations
   - Fort Bliss - Desert and high-altitude testing
   - Fort Polk - Jungle and swamp testing

3. **Mobility Testing** (4 locations)
   - Red River Army Depot - Maintenance and mobility testing
   - Anniston Army Depot - Vehicle testing
   - Fort Leonard Wood - Engineering testing
   - Fort Stewart - Armor and mechanized testing

4. **Sensor Testing** (2 locations)
   - White Sands Missile Range - Sensor and communications testing
   - Fort Riley - Cavalry and reconnaissance testing

5. **Integration Testing** (5 locations)
   - Fort Hood - Operational testing
   - Fort Irwin National Training Center - Combat scenario testing
   - Fort Benning - Infantry integration
   - Fort Campbell - Air assault testing
   - Fort Bragg - Special operations testing

### Location Data Structure
Each location includes:
- **Coordinates**: Latitude, longitude, and altitude
- **Description**: Detailed facility description
- **Test Type**: Category of testing performed
- **Facility**: Command or organization responsible
- **Status**: Current operational status
- **Test Cases**: Associated test case IDs
- **Environment**: Comprehensive MIL-STD-810H environmental conditions
- **Capabilities**: Available testing capabilities
- **Schedule**: Last and next scheduled test dates
- **MIL-STD Compliance**: Standards compliance information

### Environmental Conditions (MIL-STD-810H)
Each location includes detailed environmental testing parameters:

#### Temperature Testing
- **Operational Range**: -40°C to +71°C (typical military range)
- **Storage Range**: Extended temperature ranges for storage conditions
- **Thermal Shock**: Rapid temperature transitions with specified rates and cycles

#### Humidity & Precipitation
- **Relative Humidity**: Up to 95% RH sustained testing
- **Rain Resistance**: Water ingress testing per MIL-STD-810H Method 506.6
- **Icing Conditions**: Freezing rain and ice accumulation testing

#### Particulate & Corrosion
- **Dust Testing**: MIL-STD-810H Method 510.6 compliance
- **Sand Testing**: Desert particulate ingress protection
- **Salt Fog**: Corrosion resistance testing for marine/coastal environments

#### Altitude & Pressure
- **High Altitude**: Pressure effects testing up to specified altitudes
- **Temperature Gradient**: Altitude-based temperature variations
- **Thin Air Effects**: High-altitude operational testing

#### Vibration & Shock
- **Vehicle Vibration**: 5-500Hz frequency ranges
- **Weapons Fire**: Shock testing from ballistic impacts
- **Transportation**: Road, rail, air, and sea transport testing

#### Electromagnetic
- **EMI Testing**: MIL-STD-461G compliance
- **EMC Testing**: Immunity and emissions testing
- **Frequency Ranges**: 10kHz to 40GHz coverage

#### Solar Radiation
- **UV Degradation**: Solar radiation effects testing
- **Heat Buildup**: Thermal effects from sun exposure
- **Exposure Duration**: Specified testing periods and angles

#### Terrain Characteristics
- **Elevation Data**: Mean, range, and slope information
- **Surface Properties**: Composition, density, thermal conductivity
- **Vegetation**: Type, density, and height specifications

### User Interface Features
- **Color-coded Test Types**: Visual indicators for different testing categories
- **Status Indicators**: Real-time status of each facility
- **Information Panel**: Expandable details about selected location
- **Responsive Design**: Works on different screen sizes

### Integration
- **Scenario Builder**: Integrated into the scenario building workflow
- **Test Planning**: Supports test case planning and execution
- **Real-time Updates**: Dynamic location information updates

## Usage

1. **Select Location**: Use the dropdown menu at the top of the Cesium view
2. **View Details**: Click on a location to see detailed information
3. **Navigate**: The globe automatically flies to the selected location
4. **Plan Tests**: Use location information for test planning and execution

## Technical Implementation

### Files Modified
- `src/types/locations.ts` - Type definitions for location data
- `src/data/testLocations.ts` - Location data and utility functions
- `src/components/CesiumMap.tsx` - Updated with dropdown and fly-to functionality

### Key Components
- **TestLocation Interface**: Defines structure for location data
- **Location Dropdown**: React select component with location options
- **Information Panel**: Collapsible panel with location details
- **CameraFlyTo**: Cesium component for smooth navigation

### Data Sources
All location data is based on real US Army testing facilities and includes:
- Actual geographic coordinates
- Real facility names and capabilities
- Accurate environmental conditions
- Current testing capabilities

## Future Enhancements
- **Real-time Status**: Connect to actual facility status APIs
- **Test Scheduling**: Integration with test scheduling systems
- **Weather Integration**: Real-time weather data for each location
- **3D Models**: Facility 3D models and infrastructure
- **Test Results**: Historical test data and results
- **Collaboration**: Multi-user location selection and planning 