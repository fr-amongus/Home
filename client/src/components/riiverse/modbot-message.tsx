import { Card } from "@/components/ui/card";

interface ModbotMessageProps {
  message: {
    targetUsername: string;
    content: string;
    warningNumber?: number;
    isBan?: boolean;
  };
}

export function ModbotMessage({ message }: ModbotMessageProps) {
  return (
    <div className="flex mb-3">
      <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center mr-2">
        <svg 
          xmlns="http://www.w3.org/2000/svg" 
          className="h-4 w-4 text-white" 
          viewBox="0 0 20 20" 
          fill="currentColor"
        >
          <path 
            fillRule="evenodd" 
            d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" 
            clipRule="evenodd" 
          />
        </svg>
      </div>
      <div className="bot-message bg-red-50 rounded-lg p-3 flex-1">
        <p className="font-medium text-sm text-primary">ModBot</p>
        <p className="text-gray-700 text-sm">
          <span className="font-bold">@{message.targetUsername}</span>: {message.content}
          {message.warningNumber !== undefined && !message.isBan && (
            ` This is warning ${message.warningNumber}/20. Further violations may result in a ban.`
          )}
        </p>
      </div>
    </div>
  );
}
