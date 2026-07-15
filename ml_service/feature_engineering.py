# feature_engineering.py
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin

class FinancialFeatureEngineering(BaseEstimator, TransformerMixin):
    """
    Converts income/debt/net-worth bucket strings to numeric values
    and engineers meaningful financial ratio features.
    MUST match the class used during training in the notebook.
    """
    def __init__(self):
        self.income_mapping = {
            '₹0-5L':     250_000,
            '₹5-10L':    750_000,
            '₹10-15L':  1_250_000,
            '₹15-20L':  1_750_000,
            '₹20-25L':  2_250_000,
            '₹25-30L':  2_750_000,
            '₹35-40L':  3_750_000,
            '₹50-55L':  5_250_000,
            '₹1-1.5Cr': 12_500_000,
            '₹3Cr+':    30_000_000,
        }
        self.debt_mapping = {
            'Not Applicable': 0,
            '₹2-4L':     300_000,
            '₹4-6L':     500_000,
            '₹6-8L':     700_000,
            '₹8-10L':    900_000,
            '₹10-12L':  1_100_000,
            '₹12-14L':  1_300_000,
            '₹14-16L':  1_500_000,
            '₹18-20L':  1_900_000,
            '₹20-25L':  2_250_000,
            '₹30-35L':  3_250_000,
        }
        self.networth_mapping = {
            '₹0-5L':       250_000,
            '₹10-15L':    1_250_000,
            '₹15-20L':    1_750_000,
            '₹25-30L':    2_750_000,
            '₹50-55L':    5_250_000,
            '₹1-1.5Cr':  12_500_000,
            '₹2-2.5Cr':  22_500_000,
            '₹3-3.5Cr':  32_500_000,
            '₹5-5.5Cr':  52_500_000,
            '₹8-8.5Cr':  82_500_000,
            '₹9-9.5Cr':  92_500_000,
            '₹20-20.5Cr':202_500_000,
            '₹25Cr+':   300_000_000,
        }

    def fit(self, X, y=None):
        return self

    def transform(self, X):
        X = X.copy()
        X['income_numeric']   = X['Annual Income Bucket'].map(self.income_mapping).fillna(0)
        X['debt_numeric']     = X['Debt Bucket'].map(self.debt_mapping).fillna(0)
        X['networth_numeric'] = X['Net Worth Bucket'].map(self.networth_mapping).fillna(0)
        X['debt_to_income_ratio']      = X['debt_numeric'] / (X['income_numeric'] + 1)
        X['networth_minus_debt']       = X['networth_numeric'] - X['debt_numeric']
        X['financial_stability_score'] = X['networth_numeric'] + X['income_numeric'] - X['debt_numeric']
        X['savings_rate']              = (X['income_numeric'] - X['debt_numeric']) / (X['income_numeric'] + 1)
        X['wealth_to_debt_ratio']      = X['networth_numeric'] / (X['debt_numeric'] + 1)
        X.drop(columns=['Annual Income Bucket', 'Debt Bucket', 'Net Worth Bucket'], inplace=True)
        return X