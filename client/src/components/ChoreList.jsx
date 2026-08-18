import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { auth } from '../firebase';

const ChoreList = ({ chores, onClaimChore, onCompleteChore, onAssignChore, onDeleteChore, userRole, currentUser }) => {
  if (!chores || chores.length === 0) {
    return (
      <div className="empty-state">
        <p>No chores available</p>
      </div>
    );
  }

  return (
    <div className="chore-list">
      {chores.map(chore => (
        <div key={chore.id} className="chore-card">
          <div className="chore-info">
            <h3>{chore.title}</h3>
            {chore.description && <p>{chore.description}</p>}
            <div className="chore-details">
              <span>Due: {new Date(chore.dueDate.seconds * 1000).toLocaleDateString()}</span>
              <span>Reward: ${chore.earnings.toFixed(2)}</span>
              {chore.status === 'completed' && <span className="status completed">Completed</span>}
              {chore.status === 'open' && <span className="status open">Open</span>}
              {chore.status === 'assigned' && <span className="status assigned">Assigned</span>}
              {chore.assignedTo && chore.assignedTo !== currentUser?.uid && (
                <span className="assigned-to">Assigned to someone else</span>
              )}
            </div>
          </div>
          <div className="chore-actions">
            {userRole === 'parent' && (
              <>
                {chore.status === 'open' && (
                  <button 
                    onClick={() => onAssignChore(chore.id)} 
                    className="btn btn-secondary"
                  >
                    Assign
                  </button>
                )}
                {chore.status === 'assigned' && (
                  <button 
                    onClick={() => onCompleteChore(chore.id)} 
                    className="btn btn-success"
                  >
                    Mark Complete
                  </button>
                )}
                {chore.status !== 'completed' && (
                  <button 
                    onClick={() => onDeleteChore(chore.id)} 
                    className="btn btn-danger"
                  >
                    Delete
                  </button>
                )}
              </>
            )}
            {userRole === 'child' && (
              <>
                {chore.status === 'open' && !chore.assignedTo && (
                  <button 
                    onClick={() => onClaimChore(chore.id)} 
                    className="btn btn-primary"
                  >
                    Claim Chore
                  </button>
                )}
                {chore.assignedTo === currentUser?.uid && chore.status === 'assigned' && (
                  <button 
                    onClick={() => onCompleteChore(chore.id)} 
                    className="btn btn-success"
                  >
                    Complete Chore
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChoreList;