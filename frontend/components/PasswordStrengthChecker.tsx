import React from 'react';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { Info, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface PasswordStrengthCheckerProps {
  password: string;
}

export function PasswordStrengthChecker({ password }: PasswordStrengthCheckerProps) {
  const calculateStrength = (password: string) => {
    let score = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      numbers: /\d/.test(password),
      symbols: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
    };

    // Calculate score
    if (checks.length) score += 20;
    if (checks.lowercase) score += 20;
    if (checks.uppercase) score += 20;
    if (checks.numbers) score += 20;
    if (checks.symbols) score += 20;

    // Bonus points for longer passwords
    if (password.length >= 12) score += 10;
    if (password.length >= 16) score += 10;

    return { score: Math.min(100, score), checks };
  };

  const getStrengthInfo = (score: number) => {
    if (score < 40) return { level: 'Weak', color: 'bg-red-500', textColor: 'text-red-700', bgColor: 'bg-red-50' };
    if (score < 60) return { level: 'Medium', color: 'bg-orange-500', textColor: 'text-orange-700', bgColor: 'bg-orange-50' };
    if (score < 80) return { level: 'Strong', color: 'bg-blue-500', textColor: 'text-blue-700', bgColor: 'bg-blue-50' };
    return { level: 'Very Strong', color: 'bg-green-500', textColor: 'text-green-700', bgColor: 'bg-green-50' };
  };

  const getSuggestions = (checks: any) => {
    const suggestions = [];
    if (!checks.length) suggestions.push('Use at least 8 characters');
    if (!checks.lowercase) suggestions.push('Add lowercase letters');
    if (!checks.uppercase) suggestions.push('Add uppercase letters');
    if (!checks.numbers) suggestions.push('Include numbers');
    if (!checks.symbols) suggestions.push('Add symbols (!@#$%^&*)');
    return suggestions;
  };

  if (!password) return null;

  const { score, checks } = calculateStrength(password);
  const strengthInfo = getStrengthInfo(score);
  const suggestions = getSuggestions(checks);

  return (
    <div className="space-y-3 mt-2">
      {/* Strength Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Password Strength</span>
          <Badge className={`${strengthInfo.textColor} ${strengthInfo.bgColor} border-0`}>
            {strengthInfo.level}
          </Badge>
        </div>
        <Progress value={score} className="h-2">
          <div className={`h-full ${strengthInfo.color} transition-all`} style={{ width: `${score}%` }} />
        </Progress>
      </div>

      {/* Requirements Checklist */}
      <div className="space-y-1">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-gray-600">Requirements:</span>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Info className="h-3 w-3 text-gray-400 cursor-help" />
              </TooltipTrigger>
              <TooltipContent>
                <p className="text-sm">Strong passwords protect your account</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        <div className="grid grid-cols-2 gap-1 text-xs">
          <div className={`flex items-center space-x-1 ${checks.length ? 'text-green-600' : 'text-gray-400'}`}>
            {checks.length ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            <span>8+ characters</span>
          </div>
          
          <div className={`flex items-center space-x-1 ${checks.uppercase ? 'text-green-600' : 'text-gray-400'}`}>
            {checks.uppercase ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            <span>Uppercase</span>
          </div>
          
          <div className={`flex items-center space-x-1 ${checks.lowercase ? 'text-green-600' : 'text-gray-400'}`}>
            {checks.lowercase ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            <span>Lowercase</span>
          </div>
          
          <div className={`flex items-center space-x-1 ${checks.numbers ? 'text-green-600' : 'text-gray-400'}`}>
            {checks.numbers ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            <span>Numbers</span>
          </div>
          
          <div className={`flex items-center space-x-1 ${checks.symbols ? 'text-green-600' : 'text-gray-400'} col-span-2`}>
            {checks.symbols ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
            <span>Special characters (!@#$%^&*)</span>
          </div>
        </div>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && (
        <div className="bg-blue-50 p-2 rounded-md">
          <div className="flex items-start space-x-2">
            <AlertTriangle className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-blue-800 font-medium">Suggestions:</p>
              <ul className="text-xs text-blue-700 space-y-0.5">
                {suggestions.slice(0, 2).map((suggestion, index) => (
                  <li key={index}>• {suggestion}</li>
                ))}
                {suggestions.length > 2 && (
                  <li>• {suggestions.length - 2} more...</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Security tip */}
      {score >= 80 && (
        <div className="bg-green-50 p-2 rounded-md">
          <div className="flex items-center space-x-2">
            <Shield className="h-4 w-4 text-green-600" />
            <p className="text-xs text-green-800">
              Great! Your password is strong and secure.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}