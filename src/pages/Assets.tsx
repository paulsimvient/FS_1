import React from 'react';
import { 
  Cloud, 
  Database, 
  FileText, 
  Globe, 
  Shield, 
  Zap, 
  Server, 
  Layers,
  CheckCircle,
  AlertTriangle,
  Info,
  ExternalLink
} from 'lucide-react';

const Assets: React.FC = () => {
  const supportedFormats = [
    { name: 'Wavefront', extension: 'obj', type: 'text', viewer: 'Online 3D Viewer', notes: '' },
    { name: '3D Studio', extension: '3ds', type: 'binary', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Stereolithography', extension: 'stl', type: 'text/binary', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'glTF', extension: 'gltf/glb', type: 'text/binary', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Object File Format', extension: 'off', type: 'text/binary', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Dotbim', extension: 'bim', type: 'text', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Rhinoceros 3D', extension: '3dm', type: 'binary', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Filmbox', extension: 'fbx', type: 'text/binary', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Collada', extension: 'dae', type: 'text', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Virtual Reality Modeling Language', extension: 'wrl', type: 'text', viewer: 'Online 3D Viewer', notes: '' },
    { name: '3D Manufacturing Format', extension: '3mf', type: 'text', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Additive Manufacturing', extension: 'amf', type: 'text', viewer: 'Online 3D Viewer', notes: '' },
    { name: 'Point Cloud - LiDAR Data Exchange', extension: 'laz/las/e57', type: 'binary', viewer: 'Potree Viewer', notes: '' },
    { name: 'Polygon File Format', extension: 'ply', type: 'text/binary', viewer: 'Potree Viewer', notes: 'Type stores meshes and point clouds' },
  ];

  const excludedFormats = [
    { name: 'Dotbim', extension: 'ifc', type: 'text', viewer: 'Online 3D Viewer*', library: 'web-ifc', reason: 'LGPL license restrictions' },
    { name: 'FreeCad', extension: 'fcstd', type: 'text', viewer: 'Online 3D Viewer*', library: 'occt-import-js', reason: 'LGPL license restrictions' },
    { name: 'Boundary Rep', extension: 'brep', type: 'text', viewer: 'Online 3D Viewer*', library: 'occt-import-js', reason: 'LGPL license restrictions' },
    { name: 'ISO 10303 CAD', extension: 'step', type: 'text', viewer: 'Online 3D Viewer*', library: 'occt-import-js', reason: 'LGPL license restrictions' },
    { name: 'Graphics Exchange', extension: 'iges', type: 'text', viewer: 'Online 3D Viewer*', library: 'occt-import-js', reason: 'LGPL license restrictions' },
  ];

  const architectureComponents = [
    {
      name: 'Backend',
      description: 'AWS Lambda functions accessed through AWS API Gateway',
      icon: Server,
      features: ['Asset Management', 'Pipeline Creation', 'Workflow Execution']
    },
    {
      name: 'Frontend WebApp',
      description: 'Single page ReactJS application deployable via CloudFront or ALB',
      icon: Globe,
      features: ['CloudFront Deployment', 'ALB Deployment', 'Responsive Design']
    },
    {
      name: 'Security',
      description: 'AWS Cognito user accounts with optional SAML federation',
      icon: Shield,
      features: ['Authentication', 'Authorization', 'Federated Access']
    }
  ];

  const costBreakdown = [
    { service: 'VPC (Optional)', quantity: '1-11x Endpoints per AZ', commercial: '$<240.91', govcloud: '$<311.13' },
    { service: 'Amazon Cloudfront (Default)', quantity: 'First 1TB - Included', commercial: '$0.00', govcloud: 'N/A' },
    { service: 'Amazon ALB (Optional)', quantity: '1 ALB, 1TB Processed', commercial: '$24.43', govcloud: '$52.56' },
    { service: 'Amazon API Gateway', quantity: '150000 requests', commercial: '$0.16', govcloud: '$0.19' },
    { service: 'Amazon DynamoDB', quantity: '750000 writes, 146250 reads, 0.30 GB storage', commercial: '$1.18', govcloud: '$2.36' },
    { service: 'AWS Lambda', quantity: '12000 invocations, 2-minute avg. duration, 256 MB memory', commercial: '$6', govcloud: '$6' },
    { service: 'AWS Step Functions', quantity: '92400 state transitions', commercial: '$2.21', govcloud: '$2.65' },
    { service: 'Amazon S3', quantity: '10 GB storage, 4000 PUT requests, 4000 GET requests', commercial: '$0.26', govcloud: '$0.41' },
    { service: 'Amazon Rekognition', quantity: '9000 Image analysis, 3 Custom Label inference units', commercial: '$22.32', govcloud: 'N/A' },
    { service: 'Amazon Elastic Container Registry', quantity: 'ECR (In region) 40GB', commercial: '$4', govcloud: '$4' },
    { service: 'Amazon Open Search Serverless (Default)', quantity: '2x Index OCU, 2x Search OCU, 100GB Data', commercial: '$703.20', govcloud: 'N/A' },
    { service: 'Amazon Open Search Provisioned (Optional)', quantity: '3x Data (r6g.large.search), 3x Master (r6g.large.search), 240GB EBS', commercial: '$743.66', govcloud: '$915.52' },
    { service: 'Amazon Location Service (Default)', quantity: '1000 Map tiles Retrieved', commercial: '$40.00', govcloud: 'N/A' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-800 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-4 mb-4">
          <Layers className="h-12 w-12 text-blue-200" />
          <div>
            <h1 className="text-3xl font-bold">Visual Asset Management System (VAMS)</h1>
            <p className="text-blue-200 text-lg">AWS Native Solution for Spatial Computing Assets</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-blue-200">
          <CheckCircle className="h-5 w-5" />
          <span>Version 2.X+ - Official Recognized and Approved Version Series</span>
        </div>
      </div>

      {/* Introduction */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <Info className="h-6 w-6 mr-2 text-blue-600" />
          Introduction
        </h2>
        <div className="prose max-w-none text-gray-700 space-y-4">
          <p>
            Visual Asset Management System (VAMS) is a purpose-built, AWS native solution for the management and distribution of specialized visual assets used in spatial computing. VAMS offers a simplified solution for organizations to ingest, store, and manage visual assets in the cloud, which empowers any user with a web browser to upload, manage, visualize, transform, and retrieve visual assets.
          </p>
          <p>
            Existing workflows that leverage both custom code and pre-built or third-party applications can also be migrated to VAMS and ran in the AWS cloud, as opposed to being limited by the on-premise capacity available. VAMS is customizable and expandable with option of being further tailored to specific use-cases by development teams.
          </p>
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Customer Value</h3>
            <p className="text-blue-800">
              VAMS addresses challenges faced by customers embarking on Spatial Computing initiatives, such as Augmented and Virtual Reality (AR/VR). Organizations that previously had to manage these assets on local systems can now do so from a web-based application.
            </p>
          </div>
        </div>
      </div>

      {/* Use Cases */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <Zap className="h-6 w-6 mr-2 text-green-600" />
          Use Cases
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-900 mb-2">Distribution and Management</h3>
            <p className="text-green-800">Distribution and management of 3D Assets using highly available S3 storage</p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">Asset Modifications</h3>
            <p className="text-blue-800">Modifications of 3D assets using VAMS Pipelines</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <h3 className="font-semibold text-purple-900 mb-2">Workflow Creation</h3>
            <p className="text-purple-800">Creating workflows for 3D asset modification using VAMS Workflows</p>
          </div>
        </div>
      </div>

      {/* Supported 3D Asset Types */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <FileText className="h-6 w-6 mr-2 text-indigo-600" />
          3D Asset Types Supported for In-Browser Viewing
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extension</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Viewer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {supportedFormats.map((format, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{format.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.extension}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.viewer}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Excluded Formats */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="h-6 w-6 mr-2 text-orange-600" />
          Excluded File Types (LGPL License Restrictions)
        </h2>
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-4">
          <p className="text-orange-800">
            These formats are excluded due to VAMS license restrictions on carrying LGPL libraries. Organizations can implement the sub-library and view these excluded file types by adding them to the onlineViewer3DFileFormats constants array.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extension</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Viewer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Required Library</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {excludedFormats.map((format, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{format.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.extension}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.viewer}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.library}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Architecture Components */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <Server className="h-6 w-6 mr-2 text-gray-600" />
          Architecture Components
        </h2>
        <div className="grid md:grid-cols-1 lg:grid-cols-3 gap-6">
          {architectureComponents.map((component, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center mb-4">
                <component.icon className="h-8 w-8 text-blue-600 mr-3" />
                <h3 className="text-xl font-semibold text-gray-900">{component.name}</h3>
              </div>
              <p className="text-gray-600 mb-4">{component.description}</p>
              <ul className="space-y-2">
                {component.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center text-sm text-gray-700">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <Database className="h-6 w-6 mr-2 text-green-600" />
          Monthly Cost Breakdown (Approximate)
        </h2>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <p className="text-green-800">
            Costs exclude free tier inclusions. You are responsible for the cost of AWS services used while running this solution.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost (Commercial)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost (GovCloud)</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {costBreakdown.map((service, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{service.service}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.quantity}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.commercial}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{service.govcloud}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Security Considerations */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <Shield className="h-6 w-6 mr-2 text-red-600" />
          Security Considerations
        </h2>
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <h3 className="font-semibold text-red-900 mb-2">Important Security Notes</h3>
            <ul className="text-red-800 space-y-2">
              <li>• Run CDK bootstrap with the least-privileged AWS IAM role needed to deploy CDK and VAMS environment components.</li>
              <li>• Currently VAMS UI web pages do not support HTTPOnly or Secure cookies for storing user authentication data.</li>
              <li>• Content Security Policies (CSPs) are currently being applied, however when deploying from the Application Load Balancer (ALB) configuration option, the CSPs are sent via HTML body instead of through headers due to current AWS ALB header re-write limitations.</li>
              <li>• Using the Cloudfront configuration option installs a AWS-managed TLS certificate and generates a unique cloudfront domain URL. Consider modifying the cloudfront distribution for your own TLS certificate and domain.</li>
              <li>• Authentication Access, ID, and file presigned URL token timeouts are set to 1 hour by default per best practice security guidelines.</li>
            </ul>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-800">
              <strong>Note:</strong> Please review all considerations with your organizations' security teams to determine if mitigations are required.
            </p>
          </div>
        </div>
      </div>

      {/* External Links */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
          <ExternalLink className="h-6 w-6 mr-2 text-blue-600" />
          Additional Resources
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          <a 
            href="https://github.com/awslabs/visual-asset-management-system" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ExternalLink className="h-5 w-5 text-blue-600 mr-3" />
            <div>
              <h3 className="font-semibold text-gray-900">GitHub Repository</h3>
              <p className="text-gray-600">View the official VAMS source code</p>
            </div>
          </a>
          <a 
            href="https://github.com/awslabs/visual-asset-management-system/blob/main/README.md" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <FileText className="h-5 w-5 text-green-600 mr-3" />
            <div>
              <h3 className="font-semibold text-gray-900">Documentation</h3>
              <p className="text-gray-600">Read the complete VAMS documentation</p>
            </div>
          </a>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-yellow-900 mb-4 flex items-center">
          <AlertTriangle className="h-6 w-6 mr-2 text-yellow-600" />
          Legal Disclaimer
        </h2>
        <div className="text-yellow-800 space-y-2">
          <p>
            This solution allows you to interact with third-party software libraries and generative AI (GAI) models from third party providers. Your use of the software libraries and third-party GAI models is governed by the terms provided to you by the third-party software library and GAI model providers when you acquired your license to use them.
          </p>
          <p>
            You are responsible for ensuring that your use of the third-party software libraries and GAI models comply with the terms governing them, and any laws, rules, regulations, policies, or standards that apply to you.
          </p>
          <p>
            You are also responsible for making your own independent assessment of the third-party software libraries and GAI models that you use, including their outputs and how third-party software libraries GAI model providers use any data that might be transmitted to them based on your deployment configuration.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Assets; 