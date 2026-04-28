// Demo data for testing without a real Figma API token
// Simulates the structure returned by the Figma REST API

import { FigmaNode, FigmaFileResponse } from '../figma/types';

const demoNodes: FigmaNode = {
  id: '0:1',
  name: 'E-Commerce Checkout',
  type: 'FRAME',
  visible: true,
  children: [
    {
      id: '1:1',
      name: 'Header',
      type: 'FRAME',
      visible: true,
      children: [
        {
          id: '1:2',
          name: 'Button_Back',
          type: 'INSTANCE',
          visible: true,
          transitionNodeID: '0:2',
          children: [
            {
              id: '1:3',
              name: 'Icon_Arrow_Left',
              type: 'VECTOR',
              visible: true,
            },
            {
              id: '1:4',
              name: 'Back',
              type: 'TEXT',
              visible: true,
              characters: 'Back',
            },
          ],
        },
        {
          id: '1:5',
          name: 'Checkout Title',
          type: 'TEXT',
          visible: true,
          characters: 'Checkout',
        },
        {
          id: '1:6',
          name: 'Cart_Badge',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '1:7',
              name: '3',
              type: 'TEXT',
              visible: true,
              characters: '3',
            },
          ],
        },
      ],
    },
    {
      id: '2:1',
      name: 'Shipping Information',
      type: 'FRAME',
      visible: true,
      children: [
        {
          id: '2:2',
          name: 'Section Title',
          type: 'TEXT',
          visible: true,
          characters: 'Shipping Address',
        },
        {
          id: '2:3',
          name: 'Input_Full_Name',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '2:4',
              name: 'Label',
              type: 'TEXT',
              visible: true,
              characters: 'Full Name',
            },
            {
              id: '2:5',
              name: 'TextField',
              type: 'RECTANGLE',
              visible: true,
            },
          ],
        },
        {
          id: '2:6',
          name: 'Input_Email',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '2:7',
              name: 'Label',
              type: 'TEXT',
              visible: true,
              characters: 'Email Address',
            },
            {
              id: '2:8',
              name: 'TextField',
              type: 'RECTANGLE',
              visible: true,
            },
          ],
        },
        {
          id: '2:9',
          name: 'Input_Phone',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '2:10',
              name: 'Label',
              type: 'TEXT',
              visible: true,
              characters: 'Phone Number',
            },
          ],
        },
        {
          id: '2:11',
          name: 'Input_Address',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '2:12',
          name: 'Dropdown_City',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '2:13',
              name: 'Label',
              type: 'TEXT',
              visible: true,
              characters: 'City',
            },
            {
              id: '2:14',
              name: 'Select',
              type: 'RECTANGLE',
              visible: true,
            },
          ],
        },
      ],
    },
    {
      id: '3:1',
      name: 'Payment Method',
      type: 'FRAME',
      visible: true,
      children: [
        {
          id: '3:2',
          name: 'Section Title',
          type: 'TEXT',
          visible: true,
          characters: 'Payment Method',
        },
        {
          id: '3:3',
          name: 'Radio_Credit_Card',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '3:4',
              name: 'RadioButton',
              type: 'ELLIPSE',
              visible: true,
            },
            {
              id: '3:5',
              name: 'Credit Card',
              type: 'TEXT',
              visible: true,
              characters: 'Credit Card',
            },
          ],
        },
        {
          id: '3:6',
          name: 'Radio_Bank_Transfer',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '3:7',
          name: 'Radio_E_Wallet',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '3:8',
          name: 'Input_Card_Number',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '3:9',
          name: 'Input_Expiry_Date',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '3:10',
          name: 'Input_CVV',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '3:11',
          name: 'Toggle_Save_Card',
          type: 'INSTANCE',
          visible: true,
        },
      ],
    },
    {
      id: '4:1',
      name: 'Order Summary',
      type: 'FRAME',
      visible: true,
      children: [
        {
          id: '4:2',
          name: 'Section Title',
          type: 'TEXT',
          visible: true,
          characters: 'Order Summary',
        },
        {
          id: '4:3',
          name: 'Card_Product_1',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '4:4',
              name: 'Product Image',
              type: 'RECTANGLE',
              visible: true,
            },
            {
              id: '4:5',
              name: 'Product Name',
              type: 'TEXT',
              visible: true,
              characters: 'Premium Headphones',
            },
            {
              id: '4:6',
              name: 'Price',
              type: 'TEXT',
              visible: true,
              characters: '$199.99',
            },
            {
              id: '4:7',
              name: 'Button_Remove',
              type: 'INSTANCE',
              visible: true,
            },
          ],
        },
        {
          id: '4:8',
          name: 'Card_Product_2',
          type: 'INSTANCE',
          visible: true,
          children: [
            {
              id: '4:9',
              name: 'Product Name',
              type: 'TEXT',
              visible: true,
              characters: 'USB-C Cable',
            },
            {
              id: '4:10',
              name: 'Price',
              type: 'TEXT',
              visible: true,
              characters: '$12.99',
            },
            {
              id: '4:11',
              name: 'Button_Remove',
              type: 'INSTANCE',
              visible: true,
            },
          ],
        },
        {
          id: '4:12',
          name: 'Input_Coupon_Code',
          type: 'INSTANCE',
          visible: true,
        },
        {
          id: '4:13',
          name: 'Button_Apply_Coupon',
          type: 'INSTANCE',
          visible: true,
        },
      ],
    },
    {
      id: '5:1',
      name: 'Footer Actions',
      type: 'FRAME',
      visible: true,
      children: [
        {
          id: '5:2',
          name: 'Total Price',
          type: 'TEXT',
          visible: true,
          characters: '$212.98',
        },
        {
          id: '5:3',
          name: 'Button_Place_Order',
          type: 'INSTANCE',
          visible: true,
          transitionNodeID: '0:3',
        },
        {
          id: '5:4',
          name: 'Link_Terms_Conditions',
          type: 'TEXT',
          visible: true,
          characters: 'By placing this order, you agree to our Terms & Conditions',
        },
        {
          id: '5:5',
          name: 'Checkbox_Newsletter',
          type: 'INSTANCE',
          visible: true,
        },
      ],
    },
  ],
};

const demoLoginScreen: FigmaNode = {
  id: '10:1',
  name: 'Login Screen',
  type: 'FRAME',
  visible: true,
  children: [
    {
      id: '10:2',
      name: 'Logo',
      type: 'RECTANGLE',
      visible: true,
    },
    {
      id: '10:3',
      name: 'Welcome Title',
      type: 'TEXT',
      visible: true,
      characters: 'Welcome back',
    },
    {
      id: '10:4',
      name: 'Input_Email_Login',
      type: 'INSTANCE',
      visible: true,
    },
    {
      id: '10:5',
      name: 'Input_Password',
      type: 'INSTANCE',
      visible: true,
    },
    {
      id: '10:6',
      name: 'Toggle_Remember_Me',
      type: 'INSTANCE',
      visible: true,
    },
    {
      id: '10:7',
      name: 'Link_Forgot_Password',
      type: 'TEXT',
      visible: true,
      characters: 'Forgot password?',
    },
    {
      id: '10:8',
      name: 'Button_Sign_In',
      type: 'INSTANCE',
      visible: true,
      transitionNodeID: '0:5',
    },
    {
      id: '10:9',
      name: 'Divider_Or',
      type: 'FRAME',
      visible: true,
    },
    {
      id: '10:10',
      name: 'Button_Sign_In_Google',
      type: 'INSTANCE',
      visible: true,
      transitionNodeID: '0:6',
    },
    {
      id: '10:11',
      name: 'Button_Sign_In_Apple',
      type: 'INSTANCE',
      visible: true,
      transitionNodeID: '0:6',
    },
    {
      id: '10:12',
      name: 'Link_Sign_Up',
      type: 'TEXT',
      visible: true,
      characters: "Don't have an account? Sign up",
      transitionNodeID: '0:7',
    },
  ],
};

export const DEMO_FILE_RESPONSE: FigmaFileResponse = {
  name: 'ShopVN Mobile App – Sprint 12',
  lastModified: new Date().toISOString(),
  version: '1.0.0',
  document: {
    id: '0:0',
    name: 'Document',
    type: 'DOCUMENT',
    visible: true,
    children: [
      {
        id: '0:page',
        name: 'Checkout Flow',
        type: 'CANVAS',
        visible: true,
        children: [demoNodes, demoLoginScreen],
      },
    ],
  },
};

export const DEMO_FIGMA_URL = 'https://www.figma.com/design/demo123/ShopVN-Mobile-App';
