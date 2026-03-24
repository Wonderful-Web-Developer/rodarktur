import React, { forwardRef } from 'react';
import { IMaskInput } from 'react-imask';

const PhoneMask = forwardRef(function PhoneMask(props, ref) {
  const { onChange, ...other } = props;
  return (
    <IMaskInput
      {...other}
      mask="+7 (000) 000-00-00"
      definitions={{ '0': /\d/ }}
      onAccept={(value) => onChange({ target: { name: props.name, value } })}
      inputRef={ref}
    />
  );
});

const PhoneInput = ({ value, onChange, name, ...props }) => {
  return (
    <IMaskInput
      mask="+7 (000) 000-00-00"
      definitions={{ '0': /\d/ }}
      value={value}
      onAccept={(value) => onChange({ target: { name, value } })}
      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
      {...props}
    />
  );
};

export default PhoneInput;