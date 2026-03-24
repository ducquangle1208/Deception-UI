import React from 'react';
import './Card.css';

const Card = ({ type, name, description, isSelected, onClick, disabled }) => {
  const cardClass = `game-card ${type.toLowerCase()}-card ${isSelected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`;

  return (
    <div className={cardClass} onClick={!disabled ? onClick : undefined}>
      <div className="card-inner">
        <h5 className="card-title">{name}</h5>
        {description && <p className="card-desc">{description}</p>}
        <div className="card-type-label">{type.toUpperCase()}</div>
      </div>
    </div>
  );
};

export default Card;
