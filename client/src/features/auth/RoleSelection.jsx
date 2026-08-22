import React from 'react';
import { Crown, Users } from 'lucide-react';

export const RoleSelection = ({ onSelect }) => (
  <div className="role-selection">
    <h1>Welcome to HomeChores!</h1>
    <p>Are you a parent or a kid in this family?</p>
    <div className="role-options">
      <button className="role-btn parent" onClick={() => onSelect('parent')}>
        <Crown />
        <span>Parent</span>
      </button>
      <button className="role-btn child" onClick={() => onSelect('child')}>
        <Users />
        <span>Kid</span>
      </button>
    </div>
  </div>
);
