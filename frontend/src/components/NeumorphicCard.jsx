import React from 'react';

const NeumorphicCard = ({ children, className = '', inset = false }) => {
    return (
        <div className={`${inset ? 'neumorphism-inset' : 'neumorphism'} p-6 ${className}`}>
            {children}
        </div>
    );
};

export default NeumorphicCard;
